import { describe, expect, it } from "vitest";

import { rowsOf, validChartRows } from "../src/size";

describe("the card's rows", () => {
    it("follow from the number of loans", () => {
        expect([0, 1, 2, 3, 4, 5].map((loans) => rowsOf({}, loans))).toEqual([6, 7, 7, 8, 8, 9]);
    });

    it("follow from the parts shown and the chart's height", () => {
        expect(rowsOf({ show_ranges: false }, 0)).toBe(5);
        expect(rowsOf({ chart_rows: 5 }, 2)).toBe(9);
        expect(rowsOf({ layout: "line", chart_rows: 5 }, 5)).toBe(1);
    });
});

it("the chart takes 2 to 8 whole rows", () => {
    expect([undefined, 2, 8].every(validChartRows)).toBe(true);
    expect([1, 9, 2.5, "3"].some(validChartRows)).toBe(false);
});
