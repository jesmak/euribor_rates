import { describe, expect, it } from "vitest";

import { axisDays, labelSides, scale, scaleLines } from "../src/chart";
import type { ChartInput } from "../src/chart";

const input = (overrides: Partial<ChartInput> = {}): ChartInput => ({
    width: 460,
    height: 190,
    start: "2024-12-14",
    today: "2026-12-14",
    rates: [
        { day: "2024-12-16", value: 2.4 },
        { day: "2026-12-11", value: 3.3 },
    ],
    ecb: [],
    ecbMode: "steps",
    loans: [],
    loanMarks: "lines",
    legend: true,
    ...overrides,
});

describe("the scale", () => {
    it("has whole steps only, clear of the legend", () => {
        const s = scale(input());
        const lines = scaleLines(s, 190);
        expect(lines.map((value) => value.toFixed(2))).toEqual(["2.50", "2.75", "3.00", "3.25"]);
        expect(lines.every((value) => s.y(value) >= 20)).toBe(true);
    });

    it("draws a flat history in the middle", () => {
        const s = scale(input({ legend: false, height: 116, rates: [{ day: "2026-12-11", value: 2 }] }));
        expect(s.y(2)).toBeCloseTo(58, 6);
        expect(scaleLines(s, 116).length).toBeGreaterThan(0);
    });

    it("has a zero without a sign where the rates cross it", () => {
        const s = scale(
            input({
                rates: [
                    { day: "2024-12-16", value: -0.4 },
                    { day: "2026-12-11", value: 0.4 },
                ],
            }),
        );
        expect(scaleLines(s, 190).some((value) => Object.is(value, 0))).toBe(true);
        expect(scaleLines(s, 190).some((value) => Object.is(value, -0))).toBe(false);
    });

    it("takes in the loans' locked rates only when they are drawn", () => {
        const loans = [{ color: "red", periods: [{ reset: "2025-01-01", until: "2026-01-01", locked: { day: "2025-01-01", value: 5 } }] }];
        expect(scale(input({ loans })).high).toBe(5);
        expect(scale(input({ loans, loanMarks: "none" })).high).toBe(3.3);
    });

    it("never points outside its days", () => {
        const s = scale(input());
        expect(s.dayAt(-5)).toBe("2024-12-14");
        expect(s.dayAt(999)).toBe("2026-12-14");
    });
});

describe("the axis", () => {
    const days = (start: string, width: number) => axisDays(scale(input({ start, width })), width);

    it("has weeks over a month, whole months over years and years alone over a long history", () => {
        expect(days("2026-11-14", 460)[0].kind).toBe("day");
        expect(days("2024-12-14", 460).every(({ day, kind }) => kind === "month" && day.endsWith("-01"))).toBe(true);
        expect(days("1998-12-30", 460).every(({ day, kind }) => kind === "year" && day.endsWith("-01-01"))).toBe(true);
    });

    it("keeps its dates apart and off the plot's sides at every width", () => {
        for (const width of [260, 320, 460, 900]) {
            for (const start of ["2026-11-14", "2025-12-14", "2024-12-14", "2021-12-14", "1998-12-30"]) {
                const s = scale(input({ start, width }));
                const places = axisDays(s, width).map(({ day }) => s.x(Date.parse(`${day}T12:00:00Z`)));
                expect(places.length).toBeGreaterThan(0);
                expect(Math.min(...places)).toBeGreaterThanOrEqual(22);
                expect(Math.max(...places)).toBeLessThanOrEqual(width - 22);
                places.slice(1).forEach((place, index) => expect(place - places[index]).toBeGreaterThan(50));
            }
        }
    });
});

it("the ECB's changes are labelled only where the label has room", () => {
    expect(labelSides([100, 115, 130, 200, 290], 300)).toEqual(["before", undefined, "after", "after", "before"]);
    expect(labelSides([100, 150, 180], 190)).toEqual(["after", undefined, undefined]);
});
