/**
 * The Euribor card: a maturity's newest rate and its history, the ECB's deposit facility rate on the same chart, and the
 * loans that follow the maturity. One or two loans are tiles over the chart, more are rows under it. The line layout is
 * the rate and its change on one row, which opens the whole card over itself.
 *
 * The card's height follows from its configuration and the number of loans. Everything but the chart keeps to lines that
 * never wrap, and the chart takes what is left of the rows.
 */
import { LitElement, html, nothing } from "lit";
import type { PropertyValues, TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { guard } from "lit/directives/guard.js";

import { axis, plot, pointer, scale } from "./chart";
import type { ChartInput, ChartTexts, Scale } from "./chart";
import { CARD_VERSION, STALE_HOURS, loanColor } from "./const";
import { isOther, ownEntities, rateSensors, sources } from "./data";
import type { Loan, Sources } from "./data";
import "./editor";
import { formatDay, formatFullDay, formatMonth, formatNumber, languageOf, percentSign, todayIn } from "./format";
import type { HomeAssistant } from "./hass";
import { browserLanguage, translate } from "./localize/localize";
import { lineRest, measureLine, nothingToShow, placeDialog, problem } from "./look";
import type { LineFit, LinePart } from "./look";
import {
    DAY,
    RANGES,
    addMonths,
    availableRanges,
    changeOver,
    changeSince,
    dayOf,
    maturityBefore,
    moment,
    nearest,
    periodsFrom,
    points,
    rangeStart,
    valueOn,
} from "./series";
import type { LockPeriod, Point, RangeKey, StatisticRow } from "./series";
import { SideScroll } from "./side-scroll";
import { MOST_TILES, heightOf, rowsOf, validChartRows } from "./size";
import { styles } from "./styles";
import { ECB_MODES, LAYOUTS, LOAN_MARKS } from "./types";
import type { EcbMode, EuriborCardConfig, LoanMarks } from "./types";

interface CardRegistration {
    type: string;
    name: string;
    description: string;
    documentationURL: string;
    preview: boolean;
}

interface Statistics {
    key: string;
    /** The history sensor whose rates these are. */
    history: string;
    rates: Point[];
    ecb: Point[];
    /** Each loan's lock periods since its start, by its rate sensor. */
    periods: Record<string, LockPeriod[]>;
    /** Whether the newest rows are the days the history sensors show. */
    complete: boolean;
    readAt: number;
    retries: number;
}

// The statistics are read from the start of Euribor when the range can be chosen, as the ranges offered depend on how
// far back they reach.
const HISTORY_START = "1998-12-30";
// A week before the first day drawn, so that the rate on that day is there even when it falls on a weekend or holiday.
const START_SLACK_DAYS = 7;
// A failed read, or one that came before the recorder had written the newest day, is tried again after a minute, the
// latter a few times at most.
const RETRY_MS = 60_000;
const MAX_RETRIES = 5;
// Without a change in its own sensors the card is still drawn this often, for a new day, an old rate and the retries.
const REDRAW_MS = 60_000;

/** The options that are the line's own, not the whole card's that it opens. */
const LINE_OPTIONS = ["layout", "title", "icon", "grid_options", "layout_options", "visibility"];

export class EuriborCard extends LitElement {
    static styles = styles;

    @property({ attribute: false }) public hass?: HomeAssistant;
    @property({ attribute: false }) public layout?: string;
    @state() private config?: EuriborCardConfig;
    @state() private statistics?: Statistics;
    @state() private range?: RangeKey;
    /** The day of the chart pointed at. */
    @state() private hover?: string;
    /** The plot's inside, in pixels. */
    @state() private size = { width: 0, height: 0 };
    @state() private lineFit: LineFit = { rest: "words", label: true };

    private found?: Sources;
    /** The number of loans last found, which the height keeps while the sensors are unavailable. */
    private loanCount = 0;
    private input?: ChartInput;
    private scale?: Scale;
    private drawnAt = 0;
    private loading?: string;
    @state() private failed?: { key: string; history: string; at: number };
    private observed?: Element;
    private inner?: EuriborCard;
    private readonly resizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => this.measure());

    constructor() {
        super();
        new SideScroll(this, () => this.renderRoot?.querySelectorAll<HTMLElement>(".look-side-scroll") ?? []);
    }

    public static getConfigElement(): HTMLElement {
        return document.createElement("euribor-card-editor");
    }

    public static getStubConfig(hass?: HomeAssistant): Record<string, unknown> {
        return { entity: hass ? (rateSensors(hass)[0] ?? "") : "" };
    }

    public setConfig(config: EuriborCardConfig): void {
        const fail = (key: string) => {
            throw new Error(translate(browserLanguage(), `errors.${key}`));
        };
        if (!config) {
            fail("invalid_configuration");
        }
        if (!LAYOUTS.includes(config.layout ?? "full")) {
            fail("invalid_layout");
        }
        if (!validChartRows(config.chart_rows)) {
            fail("invalid_chart_rows");
        }
        // A mistyped value would draw a part of the card wrong without a word.
        const named = { loans_on_chart: LOAN_MARKS, ecb: ECB_MODES, range: RANGES.map(({ key }) => key) };
        for (const [name, values] of Object.entries(named)) {
            const value = config[name];
            if (value !== undefined && value !== null && !values.some((allowed) => allowed === value)) {
                throw new Error(`${translate(browserLanguage(), "errors.invalid_configuration")}: ${name} (${values.join(", ")})`);
            }
        }
        if (config.loans !== undefined && config.loans !== null && !Array.isArray(config.loans)) {
            throw new Error(`${translate(browserLanguage(), "errors.invalid_configuration")}: loans ([])`);
        }
        if (config.range !== this.config?.range) {
            this.range = undefined;
        }
        this.config = { ...config };
    }

    // ---- The height ----

    public getCardSize(): number {
        return Math.ceil(heightOf(this.rows()) / 50);
    }

    /** One section at the most. The rows follow from the configuration and the loans, so a sections view's layout tab can't change them. */
    public getGridOptions(): Record<string, unknown> {
        const rows = this.rows();
        return { columns: 12, min_columns: 12, max_columns: 12, rows, min_rows: rows, max_rows: rows };
    }

    private rows(): number {
        return rowsOf(this.config ?? {}, this.loanCount);
    }

    // ---- The card's life ----

    public connectedCallback(): void {
        super.connectedCallback();
        // Back on the page, such as after a change of view, the size is watched again.
        if (this.hass) {
            this.requestUpdate();
        }
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        this.resizes?.disconnect();
        this.observed = undefined;
        this.stopFollowing();
        // Off the page a dialog keeps its open attribute, and would come back open but no longer placed over the card.
        this.renderRoot.querySelector<HTMLDialogElement>("dialog[open]")?.close();
    }

    /** Home Assistant hands over a new `hass` at every change of any state, and few of them are the integration's. */
    protected shouldUpdate(changed: PropertyValues): boolean {
        const previous = changed.get("hass") as HomeAssistant | undefined;
        const hass = this.hass;
        if (!previous || !hass || [...changed.keys()].some((key) => key !== "hass") || Date.now() - this.drawnAt > REDRAW_MS) {
            return true;
        }
        return (
            previous.entities !== hass.entities ||
            previous.locale !== hass.locale ||
            previous.language !== hass.language ||
            previous.config?.time_zone !== hass.config?.time_zone ||
            ownEntities(hass).some((id) => previous.states[id] !== hass.states[id])
        );
    }

    protected willUpdate(changed: PropertyValues): void {
        if (changed.size === 1 && changed.has("hover")) {
            return;
        }
        this.drawnAt = Date.now();
        // The line shows no loans, so it asks for none of their lock periods either.
        this.found =
            this.hass && this.config?.entity ? sources(this.hass, this.config.entity, this.isLine() ? [] : this.config.loans) : undefined;
        this.loanCount = this.found?.loans.length ?? this.loanCount;
        if (this.found) {
            // Once another maturity is chosen, the earlier one's history is never shown as its own, nor a failure to read it.
            this.statistics = this.statistics?.history === this.found.history ? this.statistics : undefined;
            this.failed = this.failed?.history === this.found.history ? this.failed : undefined;
        }
        this.input = this.found && this.chartInput(this.found);
        this.scale = this.input && scale(this.input);
    }

    protected updated(changed: PropertyValues): void {
        super.updated(changed);
        if (this.inner && changed.has("hass")) {
            this.inner.hass = this.hass;
        }
        this.watch();
        if (changed.has("hass") || changed.has("config")) {
            void this.loadStatistics();
        }
    }

    private isLine(): boolean {
        return this.config?.layout === "line";
    }

    /** Watches the plot, or the whole line, whose sizes decide what is drawn. */
    private watch(): void {
        const part = this.renderRoot.querySelector(this.isLine() ? ".look-line" : ".plot") ?? undefined;
        if (part !== this.observed) {
            this.resizes?.disconnect();
            if (part) {
                this.resizes?.observe(part);
            }
            this.observed = part;
        }
        this.measure();
    }

    private measure(): void {
        if (this.isLine()) {
            const fit = measureLine(this.renderRoot, this.lineFit);
            if (fit.rest !== this.lineFit.rest) {
                this.lineFit = fit;
            }
            return;
        }
        const box = this.renderRoot.querySelector(".plot");
        if (box && (box.clientWidth !== this.size.width || box.clientHeight !== this.size.height)) {
            this.size = { width: box.clientWidth, height: box.clientHeight };
        }
    }

    // ---- Drawing ----

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass || !this.config) {
            return nothing;
        }
        const found = this.found;
        if (!found) {
            return this.isLine()
                ? html`<ha-card class="look-line">${this.reason(true)}</ha-card>`
                : this.card(html`<div class="card">${this.ownHeader()} ${this.reason(false)}</div>`);
        }
        if (this.isLine()) {
            return html`${this.card(this.line(found))}
                <dialog
                    class="look-dialog"
                    aria-label=${this.name(found)}
                    @close=${this.wholeClosed}
                    @click=${this.wholeClicked}
                ></dialog>`;
        }
        const tiles = found.loans.length <= MOST_TILES;
        return this.card(
            html`<div class="card">
                ${this.header(found)} ${tiles ? this.tiles(found.loans) : nothing} ${this.ranges()} ${this.chart(found)}
                ${tiles ? nothing : this.loanRows(found.loans)}
            </div>`,
        );
    }

    private card(content: TemplateResult): TemplateResult {
        return html`<ha-card style="height: ${heightOf(this.rows())}px">${content}</ha-card>`;
    }

    /** Why there is no rate to show. */
    private reason(beside: boolean): TemplateResult {
        const { entity } = this.config!;
        const hass = this.hass!;
        if (!entity) {
            return problem("setup", this.text("card.no_entity"), { beside });
        }
        if (!hass.states[entity]) {
            return problem("missing", this.text("card.not_found"), { ids: [entity], beside });
        }
        return isOther(hass, entity)
            ? problem("missing", this.text("card.wrong_entity"), { ids: [entity], beside })
            : problem("unavailable", this.text("card.unavailable"), { beside });
    }

    /** The header over a problem, with only the icon and the title that the configuration itself has. */
    private ownHeader(): TemplateResult | typeof nothing {
        const title = this.config?.title?.trim();
        const icon = this.config?.icon?.trim();
        return title || icon
            ? html`<div class="look-header">
                  ${icon ? html`<div class="look-disc"><ha-icon .icon=${icon}></ha-icon></div>` : nothing}
                  ${title ? html`<span class="look-title" title=${title}>${title}</span>` : nothing}
              </div>`
            : nothing;
    }

    private header(found: Sources): TemplateResult {
        const title = this.heading(found);
        const days = this.staleDays(found);
        const day = found.rate.attributes.latest_date;
        const rate = html`${this.percent(Number(found.rate.state), 3)}`;
        return html`<div class="look-header">
                ${this.config?.icon ? html`<div class="look-disc"><ha-icon .icon=${this.config.icon}></ha-icon></div>` : nothing}
                <span class="look-title" title=${title}>${title}</span>
                ${this.tappable(found.rate.entity_id, `reading ${days === undefined ? "" : "old"}`, rate)}
                ${
                    this.hasAttribute("in-dialog")
                        ? html`<button
                              class="close"
                              title=${this.text("card.close")}
                              aria-label=${this.text("card.close")}
                              @click=${() => this.closest("dialog")?.close()}
                          >
                              <ha-icon icon="mdi:close"></ha-icon>
                          </button>`
                        : nothing
                }
            </div>
            <div class="look-sub ${days === undefined ? "" : "warn"}">
                ${
                    days !== undefined
                        ? this.text("card.stale", { days: String(days) })
                        : typeof day === "string"
                          ? this.text("card.rate_day", { date: formatDay(this.hass, day) })
                          : ""
                }
            </div>`;
    }

    // ---- The loans ----

    private tiles(loans: Loan[]): TemplateResult | typeof nothing {
        if (!loans.length) {
            return nothing;
        }
        const one = loans.length === 1;
        return html`<div class="tiles" style="grid-template-columns: repeat(${loans.length}, minmax(0, 1fr))">
            ${loans.map((loan, index) => {
                const locked =
                    one && loan.locked !== undefined
                        ? ` · ${this.text("card.locked_line", { rate: this.number(loan.locked, 3), margin: this.number(loan.margin, 2) })}${loan.roundingStep && loan.rate !== undefined ? ` ≈ ${this.number(loan.rate, 3)}` : ""}`
                        : "";
                const pending = this.text(one ? "card.pending_long" : "card.pending");
                const reset = `${this.resetDay(loan)}${locked}`;
                const next = loan.pending
                    ? html`<span class="wait" title=${pending}>${pending}</span>`
                    : html`${one ? `${this.text("card.next")} ` : ""}${this.change(loan)}`;
                return this.tappable(
                    loan.entity,
                    "tile",
                    html`<span class="cut" title=${loan.name}>${this.dot(index)}${loan.name}</span>
                        <div class="tile-value">${this.percent(loan.rate, 3)}</div>
                        <span class="cut">${next}</span>
                        <span class="cut" title=${reset}>${reset}</span>`,
                );
            })}
        </div>`;
    }

    private loanRows(loans: Loan[]): TemplateResult {
        return html`<div class="loans">
            ${loans.map((loan, index) => {
                const reset = this.text("card.reset", { date: this.resetDay(loan) });
                return this.tappable(
                    loan.entity,
                    "loan",
                    html`<span>
                            <span class="loan-main cut" title=${loan.name}>${this.dot(index)}${loan.name}</span>
                            <span class="loan-more cut" title=${reset}>${reset}</span>
                        </span>
                        <span>
                            <span class="loan-main cut">${this.percent(loan.rate, 3)}</span>
                            <span class="loan-more cut"
                                >${loan.pending ? html`<span class="wait">${this.text("card.pending")}</span>` : this.change(loan)}</span
                            >
                        </span>`,
                );
            })}
        </div>`;
    }

    private dot(index: number): TemplateResult {
        return html`<i class="dot" style="background: ${loanColor(index)}"></i>`;
    }

    /** What the loan's rate would change by at the newest Euribor, and to. A rise is red, as a borrower sees it. */
    private change(loan: Loan): TemplateResult {
        const tone = !loan.change ? "" : loan.change > 0 ? "up" : "down";
        return html`<b class=${tone}>${this.signed(loan.change)}</b>
            <svg class="arrow" viewBox="4 4 16 16" aria-hidden="true">
                <path d="M4,11V13H16L10.5,18.5L11.92,19.92L19.84,12L11.92,4.08L10.5,5.5L16,11H4Z"></path>
            </svg>
            ${this.percent(loan.rateToday, 3)}`;
    }

    private resetDay(loan: Loan): string {
        if (!loan.nextReset) {
            return "–";
        }
        const days = Math.round((Date.parse(loan.nextReset) - Date.parse(this.today())) / 86_400_000);
        return `${formatFullDay(this.hass, loan.nextReset)} · ${this.text("card.days", { days: String(days) })}`;
    }

    /** A part that stands for a sensor, which a tap opens. */
    private tappable(entity: string, classes: string, content: TemplateResult): TemplateResult {
        const open = () =>
            this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: entity }, bubbles: true, composed: true }));
        return html`<div
            class=${classes}
            role="button"
            tabindex="0"
            @click=${open}
            @keydown=${(event: KeyboardEvent) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    open();
                }
            }}
        >
            ${content}
        </div>`;
    }

    // ---- The chart ----

    /** The ranges, with the change over the one shown. The row holds its place while the history loads. */
    private ranges(): TemplateResult | typeof nothing {
        if (this.config?.show_ranges === false) {
            return nothing;
        }
        const rates = this.statistics?.rates ?? [];
        const current = this.currentRange();
        // Counted back from the newest rate's day, as the line's is, so a year's change is the same on both.
        const change = changeOver(rates, rangeStart(current, rates, rates.at(-1)?.day ?? this.today()));
        return html`<div class="ranges">
            <div class="look-pills look-side-scroll" role="group" aria-label=${this.text("card.range")}>
                ${this.availableRanges().map(
                    (key) =>
                        html`<button
                            class="look-pill ${key === current ? "on" : ""}"
                            aria-pressed=${key === current ? "true" : "false"}
                            @click=${() => {
                                this.range = key;
                                this.hover = undefined;
                            }}
                        >
                            ${this.text(`ranges.${key}`)}
                        </button>`,
                )}
            </div>
            ${change === undefined ? nothing : html`<span class="change">${this.text("card.change", { change: this.signed(change) })}</span>`}
        </div>`;
    }

    private chart(found: Sources): TemplateResult {
        const { input, scale: drawn } = this;
        const empty = this.noChart(found);
        const point = input && this.hover ? input.rates.find((rate) => rate.day === this.hover) : undefined;
        return html`<div class="chart">
            <div
                class="plot look-plot"
                tabindex="0"
                role="img"
                aria-label=${this.text("card.chart")}
                @pointerdown=${this.pointAt}
                @pointermove=${this.pointAt}
                @pointerleave=${(event: PointerEvent) => {
                    // A touch ends with the finger leaving, so the day it showed stays until the next touch.
                    if (event.pointerType !== "touch") {
                        this.hover = undefined;
                    }
                }}
                @keydown=${this.moveAlong}
                @blur=${() => (this.hover = undefined)}
            >
                ${guard([input, this.hass?.locale, this.hass?.language], () => (input && drawn ? plot(input, drawn, this.chartTexts()) : nothing))}
                ${input && drawn && point ? pointer(input, drawn, point) : nothing} ${empty === nothing ? this.legend(found) : empty}
            </div>
            <div class="axis">
                ${guard([input, this.hass?.locale, this.hass?.language], () => (input && drawn ? axis(drawn, input.width, this.chartTexts()) : nothing))}
            </div>
            ${input && drawn && point ? this.tip(found, input, drawn, point) : nothing}
        </div>`;
    }

    /** Why the chart has no line, once the history has been read or has failed to be. */
    private noChart(found: Sources): TemplateResult | typeof nothing {
        if (this.input) {
            return nothing;
        }
        if (this.failed) {
            return nothingToShow("mdi:cloud-off-outline", this.text("card.history_failed"), { middle: true });
        }
        // Without the history sensor nothing is read. A plot not measured yet gets its line as soon as it is.
        return !found.history || (this.statistics && this.size.width)
            ? nothingToShow("mdi:chart-line", this.text("card.no_history"), { middle: true })
            : nothing;
    }

    private chartTexts(): ChartTexts {
        return {
            number: (value, digits, signed) => formatNumber(this.hass, value, digits, signed),
            percent: percentSign(this.hass),
            day: (day) => formatDay(this.hass, day),
            month: (day) => formatMonth(this.hass, day),
        };
    }

    private chartInput(found: Sources): ChartInput | undefined {
        const all = this.statistics?.rates ?? [];
        if (!this.size.width || !this.size.height || !all.length) {
            return undefined;
        }
        const today = this.today();
        const start = rangeStart(this.currentRange(), all, today);
        const rates = all.filter((point) => point.day >= start);
        // The history can be older than the range, such as after a long outage.
        if (!rates.length) {
            return undefined;
        }
        const ecbAll = found.ecbRate ? (this.statistics?.ecb ?? []) : [];
        const before = ecbAll.filter((point) => point.day < start).at(-1);
        return {
            ...this.size,
            start,
            today,
            rates,
            ecb: [...(before ? [before] : []), ...ecbAll.filter((point) => point.day >= start)],
            ecbMode: this.ecbMode(),
            loans: found.loans.map((loan, index) => ({
                color: loanColor(index),
                periods: (this.statistics?.periods[loan.entity] ?? []).filter((period) => period.until > start),
            })),
            loanMarks: this.loanMarks(),
            legend: this.hasLegend(found),
        };
    }

    private showsEcb(found: Sources): boolean {
        return !!found.ecbRate && this.ecbMode() !== "none";
    }

    private showsLocked(found: Sources): boolean {
        return found.loans.length > 0 && this.loanMarks() !== "none";
    }

    private hasLegend(found: Sources): boolean {
        return this.showsEcb(found) || this.showsLocked(found);
    }

    // The rate's own line needs no entry, as it is what the title names.
    private legend(found: Sources): TemplateResult | typeof nothing {
        if (!this.hasLegend(found)) {
            return nothing;
        }
        return html`<div class="look-plate look-legend">
            ${
                this.showsLocked(found)
                    ? html`<span class=${found.loans.length > MOST_TILES ? "many" : ""}
                          >${found.loans.map((_, index) => html`<i style="background: ${loanColor(index)}"></i>`)}${this.text("card.locked_legend")}</span
                      >`
                    : nothing
            }
            ${this.showsEcb(found) ? html`<span><i class="ecb-key"></i>${this.text("card.ecb_legend")}</span>` : nothing}
        </div>`;
    }

    /** The rates of the day pointed at: the Euribor's, the ECB's, and each loan's with today's margin. */
    private tip(found: Sources, input: ChartInput, drawn: Scale, { day, value }: Point): TemplateResult {
        const x = drawn.x(Date.parse(`${day}T12:00:00Z`));
        const place = x < input.width / 2 ? `left: ${(x + 12).toFixed(0)}px` : `right: ${(input.width - x + 12).toFixed(0)}px`;
        const ecb = this.showsEcb(found) ? valueOn(this.statistics?.ecb ?? [], day) : undefined;
        const row = (color: string, name: string, rate: string) =>
            html`<span
                ><span><i class="dot" style="background: ${color}"></i>${name}</span><span>${rate}</span></span
            >`;
        return html`<div class="look-tip" style="${place}; top: 4px" aria-hidden="true">
            <b>${formatFullDay(this.hass, day)}</b>
            ${row("var(--euribor-rate)", "Euribor", this.percent(value, 3))}
            ${ecb ? row("var(--euribor-ecb)", this.text("card.ecb_short"), this.percent(ecb.value, 2)) : nothing}
            ${found.loans.map((loan, index) => {
                const period = this.statistics?.periods[loan.entity]?.find(({ reset, until }) => reset <= day && day < until);
                return period ? row(loanColor(index), loan.name, this.percent(period.rate, 3)) : nothing;
            })}
        </div>`;
    }

    private readonly pointAt = (event: PointerEvent): void => {
        const { input, scale: drawn } = this;
        if (input && drawn) {
            const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
            this.hover = nearest(input.rates, drawn.dayAt(((event.clientX - box.left) / box.width) * input.width))?.day;
        }
    };

    /** The arrow keys move along the days drawn, Home and End to their ends. */
    private readonly moveAlong = (event: KeyboardEvent): void => {
        const rates = this.input?.rates ?? [];
        const last = rates.length - 1;
        const at = rates.findIndex((point) => point.day === this.hover);
        const current = at < 0 ? last : at;
        const next = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: last }[event.key];
        if (next !== undefined && last >= 0) {
            event.preventDefault();
            this.hover = rates[Math.min(Math.max(next, 0), last)].day;
        }
    };

    // ---- The line ----

    /** The rate on one row, with its change over the maturity's own length, which opens the whole card. */
    private line(found: Sources): TemplateResult {
        const title = this.heading(found);
        const rates = this.statistics?.rates ?? [];
        const newest = rates.at(-1);
        const change = changeSince(rates, newest && maturityBefore(found.maturity, newest.day));
        const rate = this.percent(Number(found.rate.state), 3);
        const period = this.text(`periods.${found.maturity.replace(" ", "_")}`);
        const days = this.staleDays(found);
        const rest: LinePart[] =
            change === undefined
                ? []
                : [{ long: `${period} ${this.signed(change)}`, short: this.signed(change), icon: "mdi:chart-line-variant" }];
        const label = [
            title || this.name(found),
            rate,
            rest[0]?.long,
            days === undefined ? "" : this.text("card.stale", { days: String(days) }),
        ]
            .filter(Boolean)
            .join(", ");
        return html`<div
            class="look-line look-line-inset look-fit-${this.lineFit.rest}"
            role="button"
            tabindex="0"
            aria-haspopup="dialog"
            aria-label=${label}
            title=${label}
            @click=${this.openWhole}
            @keydown=${(event: KeyboardEvent) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    this.openWhole();
                }
            }}
        >
            ${this.config?.icon ? html`<div class="look-disc"><ha-icon .icon=${this.config.icon}></ha-icon></div>` : nothing}
            <span class="look-line-main">${title}</span>
            ${lineRest(rest, this.lineFit)}
            <span class="line-rate ${days === undefined ? "" : "old"}">${rate}</span>
        </div>`;
    }

    private readonly openWhole = (): void => {
        const dialog = this.renderRoot.querySelector<HTMLDialogElement>(".look-dialog");
        if (!dialog || dialog.open || !this.config) {
            return;
        }
        const inner = document.createElement("euribor-card") as EuriborCard;
        inner.toggleAttribute("in-dialog", true);
        inner.setConfig(
            Object.fromEntries(Object.entries(this.config).filter(([key]) => !LINE_OPTIONS.includes(key))) as EuriborCardConfig,
        );
        inner.hass = this.hass;
        this.inner = inner;
        dialog.replaceChildren(inner);
        dialog.showModal();
        this.place();
        this.dialogResizes?.observe(dialog);
        window.addEventListener("resize", this.place);
        window.addEventListener("scroll", this.place, true);
        void inner.updateComplete.then(this.place);
    };

    /** Over the card, where it stays through scrolls and resizes. */
    private readonly place = (): void => {
        const dialog = this.renderRoot.querySelector<HTMLDialogElement>("dialog[open]");
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (dialog && card) {
            placeDialog(dialog, card);
        }
    };

    private readonly dialogResizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(this.place);

    private stopFollowing(): void {
        this.dialogResizes?.disconnect();
        window.removeEventListener("resize", this.place);
        window.removeEventListener("scroll", this.place, true);
    }

    private readonly wholeClosed = (): void => {
        this.stopFollowing();
        this.renderRoot.querySelector(".look-dialog")?.replaceChildren();
        this.inner = undefined;
        this.renderRoot.querySelector<HTMLElement>(".look-line")?.focus();
    };

    /** A tap on the backdrop, outside the dialog's box, closes it. */
    private readonly wholeClicked = (event: MouseEvent): void => {
        const dialog = event.currentTarget as HTMLDialogElement;
        const box = dialog.getBoundingClientRect();
        const outside = event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
        if (event.target === dialog && outside) {
            dialog.close();
        }
    };

    // ---- The data ----

    private async loadStatistics(): Promise<void> {
        const found = this.found;
        const hass = this.hass;
        const callWS = hass?.callWS?.bind(hass);
        if (!hass || !callWS || !found?.history) {
            return;
        }
        const ecbHistory = !this.isLine() && this.ecbMode() !== "none" ? found.ecbHistory : undefined;
        const ids = [found.history, ...(ecbHistory ? [ecbHistory] : [])];
        const start = this.historyStart(found);
        // A history sensor's state is the day of its newest rate, so a new day reads the statistics again. A loan's
        // periods change with the reset that locks its rate, and their rates with its margin and rounding.
        const key = [
            start,
            ...ids.map((id) => `${id}:${this.hass?.states[id]?.state}`),
            ...found.loans.map((loan) => [loan.entity, loan.reset, loan.pending, loan.margin, loan.roundingStep, loan.rounding].join(":")),
        ].join("|");
        const now = Date.now();
        const read = this.statistics?.key === key ? this.statistics : undefined;
        if (
            this.loading === key ||
            (read && (read.complete || read.retries >= MAX_RETRIES || now - read.readAt < RETRY_MS)) ||
            (this.failed?.key === key && now - this.failed.at < RETRY_MS)
        ) {
            return;
        }
        this.loading = key;
        try {
            const [rows, ...answers] = await Promise.all([
                callWS<Record<string, StatisticRow[]>>({
                    type: "recorder/statistics_during_period",
                    start_time: `${start}T00:00:00Z`,
                    statistic_ids: ids,
                    period: "day",
                    types: ["mean"],
                }),
                ...found.loans.map((loan) => callWS<unknown>({ type: "euribor_rates/loan_periods", entity_id: loan.entity })),
            ]);
            // A newer day's read has begun since, and its answer is the one to show.
            if (this.loading !== key) {
                return;
            }
            const zone = hass.config?.time_zone;
            const rates = points(rows[found.history], zone);
            const ecb = ecbHistory ? points(rows[ecbHistory], zone) : [];
            // The history sensor shows a new day as soon as its rows are queued, which can be before the recorder writes them.
            const newest = (series: Point[], id?: string): boolean => !id || series.at(-1)?.day === this.hass?.states[id]?.state;
            this.statistics = {
                key,
                history: found.history,
                rates,
                ecb,
                periods: Object.fromEntries(found.loans.map((loan, index) => [loan.entity, periodsFrom(answers[index])])),
                complete: newest(rates, found.history) && newest(ecb, ecbHistory),
                readAt: now,
                retries: read ? read.retries + 1 : 0,
            };
            this.failed = undefined;
        } catch (error) {
            this.failed = { key, history: found.history, at: now };
            console.error("euribor-card: the statistics couldn't be read", error);
        } finally {
            if (this.loading === key) {
                this.loading = undefined;
            }
        }
    }

    /** The first day read: only as far back as the layout draws, the whole history where a range can be chosen. */
    private historyStart(found: Sources): string {
        const back = (day: string) => dayOf(moment(day) - START_SLACK_DAYS * DAY);
        if (this.isLine()) {
            // The line's change is over the maturity's length back from the newest rate, whose day is the history sensor's state.
            const newest = found.history ? this.hass?.states[found.history]?.state : undefined;
            const from = newest && /^\d{4}-\d{2}-\d{2}$/.test(newest) ? maturityBefore(found.maturity, newest) : undefined;
            return from ? back(from) : HISTORY_START;
        }
        const months = RANGES.find(({ key }) => key === (this.config?.range ?? "1y"))?.months;
        return this.config?.show_ranges === false && months ? back(addMonths(this.today(), -months)) : HISTORY_START;
    }

    private availableRanges(): RangeKey[] {
        return availableRanges(this.statistics?.rates ?? [], this.today());
    }

    private currentRange(): RangeKey {
        const available = this.availableRanges();
        if (this.range && available.includes(this.range) && this.config?.show_ranges !== false) {
            return this.range;
        }
        const preset = this.config?.range ?? "1y";
        return available.includes(preset) ? preset : "all";
    }

    private loanMarks(): LoanMarks {
        return this.config?.loans_on_chart ?? "lines";
    }

    private ecbMode(): EcbMode {
        return this.config?.ecb ?? "steps";
    }

    /** How many days ago the newest rate was published, when that is too long ago for it to be the newest there is. */
    private staleDays(found: Sources): number | undefined {
        const hours = (Date.now() - Date.parse(found.published?.state ?? "")) / 3_600_000;
        return hours > STALE_HOURS ? Math.floor(hours / 24) : undefined;
    }

    // ---- Texts ----

    private name(found: Sources): string {
        return this.hass?.formatEntityName?.(found.rate, [{ type: "device" }]) || String(found.rate.attributes.friendly_name ?? "Euribor");
    }

    /** A title of only spaces is none. */
    private heading(found: Sources): string {
        return this.config?.title ? this.config.title.trim() : this.name(found);
    }

    private today(): string {
        return todayIn(this.hass?.config?.time_zone);
    }

    private number(value: number, digits: number): string {
        return formatNumber(this.hass, value, digits);
    }

    private percent(value: number | undefined, digits: number): string {
        return value === undefined || Number.isNaN(value) ? "–" : `${this.number(value, digits)}${percentSign(this.hass)}`;
    }

    private signed(value: number | undefined): string {
        return value === undefined ? "–" : formatNumber(this.hass, value, 3, true);
    }

    private text(key: string, replacements?: Record<string, string>): string {
        return translate(languageOf(this.hass), key, replacements);
    }
}

if (!customElements.get("euribor-card")) {
    console.info(
        `%c  EURIBOR-CARD \n%c  ${CARD_VERSION}    `,
        "color: orange; font-weight: bold; background: black",
        "color: white; font-weight: bold; background: dimgray",
    );

    const registry = window as unknown as { customCards?: CardRegistration[] };
    registry.customCards = registry.customCards ?? [];
    registry.customCards.push({
        type: "euribor-card",
        name: translate(browserLanguage(), "common.name"),
        description: translate(browserLanguage(), "common.description"),
        documentationURL: "https://github.com/jesmak/euribor_rates#euribor-card",
        preview: true,
    });
    customElements.define("euribor-card", EuriborCard);
}

declare global {
    interface HTMLElementTagNameMap {
        "euribor-card": EuriborCard;
    }
}
