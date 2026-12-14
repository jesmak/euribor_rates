/**
 * The chart's plot, drawn as SVG at the size it is given, in pixels, with the scale's numbers and the axis as texts over
 * it and under it. What the pointer is on is drawn apart, as it changes on every move.
 */
import { html, nothing, svg } from "lit";
import type { SVGTemplateResult, TemplateResult } from "lit";

import { DAY, dayOf, moment, steps } from "./series";
import type { LockPeriod, Point } from "./series";
import type { EcbMode, LoanMarks } from "./types";

interface ChartLoan {
    color: string;
    periods: LockPeriod[];
}

export interface ChartInput {
    width: number;
    height: number;
    start: string;
    today: string;
    /** The rates from the start on, the oldest first. */
    rates: Point[];
    /** The ECB's rate from the start on, with the day before it, so a step on the first day still shows as a step. */
    ecb: Point[];
    ecbMode: EcbMode;
    loans: ChartLoan[];
    loanMarks: LoanMarks;
    /** Whether the legend is over the chart, which then keeps a line clear for it. */
    legend: boolean;
}

/** How the viewer's language writes what the chart says. */
export interface ChartTexts {
    number: (value: number, digits: number, signed?: boolean) => string;
    percent: string;
    day: (day: string) => string;
    month: (day: string) => string;
}

/** What the lines keep from the plot's edges, with the legend's line over them and without. */
const TOP = 8;
const TOP_LEGEND = 26;
const BOTTOM = 8;
/** The least between two of the scale's lines, and between two dates on the axis. */
const LINE_GAP = 45;
const DATE_GAP = 64;
/** A date keeps this far from the plot's sides, or its ends are cut. */
const DATE_SIDE = 22;
/** The legend's line, under which the scale starts. */
const SCALE_TOP = 20;
/** The height of one of the scale's numbers, which is under its line, and its gap from it. */
const NUMBER_HEIGHT = 18;
const SCALE_STEPS = [0.01, 0.02, 0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 5];
/** The width of an ECB change's label, with its gap from the mark. */
const ECB_LABEL = 40;

export interface Scale {
    start: number;
    end: number;
    low: number;
    high: number;
    step: number;
    x(time: number): number;
    y(value: number): number;
    /** The day under a point on the chart. */
    dayAt(x: number): string;
}

export function scale(input: ChartInput): Scale {
    const start = moment(input.start);
    const end = moment(input.today);
    const values = input.rates.map((point) => point.value);
    if (input.ecbMode === "steps") {
        values.push(...input.ecb.map((point) => point.value));
    }
    if (input.loanMarks !== "none") {
        values.push(...input.loans.flatMap((loan) => loan.periods.map((period) => period.locked.value)));
    }
    let low = Math.min(...values);
    let high = Math.max(...values);
    // A flat line is drawn in the middle.
    if (high - low < 0.05) {
        const middle = (low + high) / 2;
        low = middle - 0.025;
        high = middle + 0.025;
    }
    const top = input.legend ? TOP_LEGEND : TOP;
    const inner = Math.max(1, input.height - top - BOTTOM);
    const most = Math.max(1, input.height / LINE_GAP);
    return {
        start,
        end,
        low,
        high,
        step: SCALE_STEPS.find((step) => (high - low) / step <= most) ?? 10,
        x: (time) => ((time - start) / (end - start)) * input.width,
        y: (value) => top + ((high - value) / (high - low)) * inner,
        dayAt: (x) => dayOf(start + Math.min(Math.max(x / input.width, 0), 1) * (end - start)),
    };
}

/** The scale's lines, each at a whole step and clear of the legend. */
export function scaleLines(s: Scale, height: number): number[] {
    // Added to zero, as a negative zero would be written with its sign.
    const first = Math.ceil(s.low / s.step - 1e-9) + 0;
    const result: number[] = [];
    for (let index = first; s.y(index * s.step) >= SCALE_TOP; index++) {
        if (s.y(index * s.step) < height - 2) {
            result.push(index * s.step);
        }
    }
    return result;
}

export function plot(input: ChartInput, s: Scale, texts: ChartTexts): TemplateResult {
    const { width, height } = input;
    const lines = scaleLines(s, height);
    const numbered = lines.filter((value) => s.y(value) + NUMBER_HEIGHT <= height);
    const digits = s.step < 0.1 || s.step === 0.25 ? 2 : s.step < 1 ? 1 : 0;
    const line = input.rates
        .map((point, index) => `${index ? "L" : "M"}${s.x(moment(point.day)).toFixed(1)},${s.y(point.value).toFixed(1)}`)
        .join("");
    return html`<svg width=${width} height=${height} aria-hidden="true">
            ${lines.map((value) => svg`<line class="grid" x1="0" x2=${width} y1=${s.y(value)} y2=${s.y(value)}></line>`)}
            ${ecb(input, s, texts)} ${input.loanMarks === "lines" ? lockLines(input, s) : nothing}
            ${svg`<path class="rate" d=${line}></path>`} ${input.loanMarks === "markers" ? lockMarkers(input, s) : nothing}
        </svg>
        ${numbered.map(
            (value, index) =>
                html`<span class="look-plate number" style="top: ${(s.y(value) + 2).toFixed(1)}px"
                    >${texts.number(value, digits)}${index === numbered.length - 1 ? texts.percent : ""}</span
                >`,
        )}`;
}

/** The line and the dot at the day pointed at. */
export function pointer(input: ChartInput, s: Scale, point: Point): TemplateResult {
    const x = s.x(moment(point.day));
    return html`<svg width=${input.width} height=${input.height} aria-hidden="true">
        ${svg`<line class="hover" x1=${x} x2=${x} y1="0" y2=${input.height}></line>
            <circle class="hover-dot" cx=${x} cy=${s.y(point.value)} r="3.5"></circle>`}
    </svg>`;
}

/** The dates under the plot: weeks over a month, whole months, or years alone over a long history. */
export function axis(s: Scale, width: number, texts: ChartTexts): TemplateResult[] {
    return axisDays(s, width).map(
        ({ day, kind }) =>
            html`<span style="left: ${s.x(moment(day)).toFixed(1)}px"
                >${kind === "day" ? texts.day(day) : kind === "year" ? day.slice(0, 4) : texts.month(day)}</span
            >`,
    );
}

export function axisDays(s: Scale, width: number): { day: string; kind: "day" | "month" | "year" }[] {
    const span = (s.end - s.start) / DAY;
    const fits = (time: number) => s.x(time) >= DATE_SIDE && s.x(time) <= width - DATE_SIDE;
    const result: { day: string; kind: "day" | "month" | "year" }[] = [];
    if (span <= 45) {
        const days = 7 * Math.max(1, Math.ceil((span / 7) * (DATE_GAP / width)));
        for (let time = s.end; time >= s.start; time -= days * DAY) {
            if (fits(time)) {
                result.unshift({ day: dayOf(time), kind: "day" });
            }
        }
        return result;
    }
    const months = [1, 2, 3, 6, 12, 24, 60].find((step) => span / 30.4 / step <= width / DATE_GAP) ?? 120;
    const first = new Date(s.start);
    const cursor = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), 1, 12));
    for (; cursor.getTime() < s.end; cursor.setUTCMonth(cursor.getUTCMonth() + 1)) {
        const index = cursor.getUTCFullYear() * 12 + cursor.getUTCMonth();
        if (index % months === 0 && fits(cursor.getTime())) {
            result.push({ day: dayOf(cursor.getTime()), kind: months >= 12 ? "year" : "month" });
        }
    }
    return result;
}

/** The side of its mark each label has room on, after it when both do. A label without room is left out. */
export function labelSides(places: number[], width: number): ("after" | "before" | undefined)[] {
    let taken = 0;
    return places.map((x, index) => {
        const side = (places[index + 1] ?? width) - x >= ECB_LABEL ? "after" : x - taken >= ECB_LABEL ? "before" : undefined;
        taken = side === "after" ? x + ECB_LABEL : x;
        return side;
    });
}

function ecb(input: ChartInput, s: Scale, texts: ChartTexts): SVGTemplateResult | typeof nothing {
    if (input.ecbMode === "none" || !input.ecb.length) {
        return nothing;
    }
    const changes = steps(input.ecb).filter((change) => moment(change.day) >= s.start);
    if (input.ecbMode === "markers") {
        const places = changes.map((change) => s.x(moment(change.day)));
        const sides = labelSides(places, input.width);
        const bottom = input.height;
        return svg`${changes.map((change, index) => {
            const x = places[index];
            const before = sides[index] === "before";
            return svg`<line class="ecb-mark" x1=${x} x2=${x} y1="0" y2=${bottom}></line>
                <path class="ecb" d="M${x - 4},${bottom}h8l-4,-7z"></path>
                ${
                    sides[index]
                        ? svg`<text class="ecb-label" x=${before ? x - 6 : x + 6} y=${bottom - 3} text-anchor=${before ? "end" : "start"}>${texts.number(change.to - change.from, 2, true)}</text>`
                        : nothing
                }`;
        })}`;
    }
    // A history shorter than the range starts the line where the history does.
    const from = input.ecb.filter((point) => moment(point.day) <= s.start).at(-1) ?? input.ecb[0];
    let path = `M${s.x(Math.max(s.start, moment(from.day))).toFixed(1)},${s.y(from.value).toFixed(1)}`;
    for (const change of changes) {
        path += `H${s.x(moment(change.day)).toFixed(1)}V${s.y(change.to).toFixed(1)}`;
    }
    return svg`<path class="ecb-step" d="${path}H${input.width}"></path>`;
}

function lockLines(input: ChartInput, s: Scale): SVGTemplateResult {
    return svg`${input.loans.map((loan) =>
        loan.periods.map((period) => {
            const from = Math.max(moment(period.reset), s.start);
            const until = Math.min(moment(period.until), s.end);
            const y = s.y(period.locked.value);
            return until > from
                ? svg`<line class="lock" style="stroke: ${loan.color}" x1=${s.x(from)} x2=${s.x(until)} y1=${y} y2=${y}></line>`
                : nothing;
        }),
    )}`;
}

// A marker is told apart by its loan's colour, the same as the loan's dot on its tile or row.
function lockMarkers(input: ChartInput, s: Scale): SVGTemplateResult {
    return svg`${input.loans.map((loan) =>
        loan.periods
            .filter((period) => moment(period.locked.day) >= s.start)
            .map(
                (period) =>
                    svg`<circle class="marker" style="stroke: ${loan.color}" cx=${s.x(moment(period.locked.day))} cy=${s.y(period.locked.value)} r="4"></circle>`,
            ),
    )}`;
}
