/**
 * The card's height in a sections view's rows, from its configuration and the number of loans it shows, never from its
 * width. The chart takes what the rows leave over the other parts.
 */
import { CHART_ROWS } from "./types";
import type { EuriborCardConfig } from "./types";

/** A sections view's row and the gap between two, in pixels. */
const ROW = 56;
const ROW_GAP = 8;

/** The most loans that are tiles over the chart. More are rows under it. */
export const MOST_TILES = 2;

/**
 * The parts' heights in pixels, each with the gap before it, as the styles have them. The sides are the padding of a wide
 * card and its border, so a narrow card's chart is a little higher and its rows are the same.
 */
const SIDES = 34;
const HEADER = 46;
const TILES = 106;
const PILLS = 38;
const CHART_GAP = 10;
const LOANS_GAP = 6;
const LOAN_ROW = 44;

export function rowsOf(config: Partial<EuriborCardConfig>, loans: number): number {
    if (config.layout === "line") {
        return 1;
    }
    const height =
        SIDES +
        HEADER +
        (loans === 0 ? 0 : loans <= MOST_TILES ? TILES : LOANS_GAP + loans * LOAN_ROW) +
        (config.show_ranges === false ? 0 : PILLS) +
        CHART_GAP +
        (config.chart_rows ?? CHART_ROWS.preferred) * (ROW + ROW_GAP);
    return Math.ceil((height + ROW_GAP) / (ROW + ROW_GAP));
}

/** The height of that many rows in pixels, the gaps between them included. */
export function heightOf(rows: number): number {
    return rows * (ROW + ROW_GAP) - ROW_GAP;
}

export function validChartRows(rows: unknown): boolean {
    return (
        rows === undefined ||
        rows === null ||
        (Number.isInteger(rows) && Number(rows) >= CHART_ROWS.least && Number(rows) <= CHART_ROWS.most)
    );
}
