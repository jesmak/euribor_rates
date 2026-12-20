/**
 * The card's visual editor, in the order the card is read: the layout, the header, the maturity and its loans, and the
 * chart. Home Assistant provides ha-form and the selectors.
 */
import { LitElement, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import { rateSensors, sources } from "./data";
import { Typing, dropdown, helperOf, layoutField, typedOnly } from "./editor-parts";
import { languageOf } from "./format";
import type { HomeAssistant } from "./hass";
import { translate } from "./localize/localize";
import { RANGES } from "./series";
import { CHART_ROWS, ECB_MODES, LAYOUTS, LOAN_MARKS } from "./types";
import type { EuriborCardConfig } from "./types";

type FormData = Record<string, unknown>;

const LOAN_MODES = ["all", "chosen", "none"] as const;
type LoanMode = (typeof LOAN_MODES)[number];

const DEFAULTS: FormData = {
    layout: "full",
    loans_on_chart: "lines",
    ecb: "steps",
    show_ranges: true,
    range: "1y",
    chart_rows: CHART_ROWS.preferred,
};

export class EuriborCardEditor extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config: EuriborCardConfig = { type: "custom:euribor-card", entity: "" };
    // Kept apart from the configuration, as chosen loans with none picked yet are an empty list just like no loans.
    @state() private loanMode: LoanMode = "all";
    private readonly typing = new Typing(this, () => this.send());
    private choices?: { registry: HomeAssistant["entities"]; entity: string; rates: string[]; loans: string[] };

    public setConfig(config: EuriborCardConfig): void {
        this.config = { ...config };
        if (!Array.isArray(config.loans)) {
            this.loanMode = "all";
        } else if (config.loans.length) {
            this.loanMode = "chosen";
        } else if (this.loanMode !== "chosen") {
            this.loanMode = "none";
        }
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) {
            return nothing;
        }
        return html`<ha-form
            .hass=${this.hass}
            .data=${{ ...DEFAULTS, ...this.config, loan_mode: this.loanMode }}
            .schema=${this.schema(this.hass)}
            .computeLabel=${(entry: { name: string }) => this.text(`editor.${entry.name}`)}
            .computeHelper=${(entry: { name: string }) => helperOf((key) => this.text(key), entry.name)}
            @value-changed=${this.valueChanged}
        ></ha-form>`;
    }

    private schema(hass: HomeAssistant): FormData[] {
        const text = (key: string) => this.text(key);
        const { rates, loans } = this.choicesFor(hass);
        return [
            layoutField(LAYOUTS, text),
            { name: "title", selector: { text: {} } },
            { name: "icon", selector: { icon: {} } },
            { name: "entity", required: true, selector: { entity: { include_entities: rates } } },
            dropdown("loan_mode", LOAN_MODES, text),
            ...(this.loanMode === "chosen" ? [{ name: "loans", selector: { entity: { multiple: true, include_entities: loans } } }] : []),
            ...(this.loanMode === "none" ? [] : [dropdown("loans_on_chart", LOAN_MARKS, text)]),
            dropdown("ecb", ECB_MODES, text),
            { name: "show_ranges", selector: { boolean: {} } },
            {
                name: "range",
                required: true,
                selector: {
                    select: { mode: "dropdown", options: RANGES.map(({ key }) => ({ value: key, label: text(`ranges.${key}`) })) },
                },
            },
            { name: "chart_rows", selector: { number: { min: CHART_ROWS.least, max: CHART_ROWS.most, step: 1, mode: "box" } } },
        ];
    }

    /** The sensors to choose from, looked up again only when the entity registry or the maturity changes, not at every state change. */
    private choicesFor(hass: HomeAssistant): { rates: string[]; loans: string[] } {
        const entity = this.config.entity;
        if (!this.choices || this.choices.registry !== hass.entities || this.choices.entity !== entity) {
            const loans = (entity ? sources(hass, entity)?.loans : undefined) ?? [];
            this.choices = { registry: hass.entities, entity, rates: rateSensors(hass), loans: loans.map((loan) => loan.entity) };
        }
        return this.choices;
    }

    private valueChanged(event: CustomEvent<{ value: FormData }>): void {
        event.stopPropagation();
        const { loan_mode: mode = "all", ...value } = event.detail.value as FormData & { loan_mode?: LoanMode };
        // The form's values with the configuration's keys in their order, so the YAML doesn't reshuffle at every change.
        const order = [...Object.keys(this.config).filter((key) => key in value), ...Object.keys(value)];
        const config = Object.fromEntries(order.map((key) => [key, value[key]])) as EuriborCardConfig;
        this.loanMode = mode;
        if (mode === "all") {
            delete config.loans;
        } else if (mode === "none" || !Array.isArray(config.loans)) {
            config.loans = [];
        }
        // The defaults are shown in the form but left out of the configuration.
        for (const [key, set] of Object.entries(config)) {
            if (set === undefined || set === null || set === "" || set === DEFAULTS[key]) {
                delete config[key];
            }
        }
        const waits = typedOnly(config, this.config, ["title", "chart_rows"]);
        this.config = config;
        this.typing.changed(waits);
    }

    private send(): void {
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
    }

    private text(key: string): string {
        return translate(languageOf(this.hass), key);
    }
}

if (!customElements.get("euribor-card-editor")) {
    customElements.define("euribor-card-editor", EuriborCardEditor);
}

declare global {
    interface HTMLElementTagNameMap {
        "euribor-card-editor": EuriborCardEditor;
    }
}
