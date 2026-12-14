import type { ActionConfig, LovelaceCardConfig } from "./hass";
import type { RangeKey } from "./series";

/** `full` is the whole card, `line` the rate on one row that opens the whole card. */
export type Layout = "full" | "line";
export const LAYOUTS: Layout[] = ["full", "line"];

export type LoanMarks = "lines" | "markers" | "none";
export const LOAN_MARKS: LoanMarks[] = ["lines", "markers", "none"];

export type EcbMode = "steps" | "markers" | "none";
export const ECB_MODES: EcbMode[] = ["steps", "markers", "none"];

/** The chart's height in a sections view's rows. */
export const CHART_ROWS = { least: 2, most: 8, preferred: 3 };

export interface ActionsConfig {
    tap_action?: ActionConfig;
    hold_action?: ActionConfig;
    double_tap_action?: ActionConfig;
}

export interface EuriborCardConfig extends LovelaceCardConfig, ActionsConfig {
    /** A maturity's rate sensor. */
    entity: string;
    layout?: Layout;
    /** Left out, the maturity's name. Only spaces is no title. */
    title?: string;
    icon?: string;
    /** The loans shown, in this order. Every loan that follows the maturity unless set, none when empty. */
    loans?: string[];
    /** How the loans' locked rates show on the chart. Lines unless set. */
    loans_on_chart?: LoanMarks;
    /** How the ECB's deposit facility rate shows on the chart, when the integration follows it. Steps unless set. */
    ecb?: EcbMode;
    /** Whether the range buttons show. They do unless set. */
    show_ranges?: boolean;
    /** The range shown first, or always when the buttons are hidden. A year unless set, all when the history is shorter. */
    range?: RangeKey;
    chart_rows?: number;
}
