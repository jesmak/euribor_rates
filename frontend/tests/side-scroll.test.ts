import { describe, expect, it } from "vitest";

import { clearOfFades, markSides, sideScrollStyles } from "../src/side-scroll";

describe("clearOfFades", () => {
    // A row 300 px wide at the page's left edge, scrolled 100 px, so it shows 100 to 400 of its buttons.
    it("leaves a button alone that already shows clear of the fades", () => {
        expect(clearOfFades(0, 300, 100, 50, 80)).toBe(100);
    });

    it("scrolls back to show a button under the left fade, with the fade's room before it", () => {
        // The button starts at 110 in the row, under the fade that ends at 124.
        expect(clearOfFades(0, 300, 100, 10, 60)).toBe(86);
    });

    it("scrolls on to show a button cut by the right edge, with the fade's room after it", () => {
        // The button runs from 350 to 430 in the row, past 400.
        expect(clearOfFades(0, 300, 100, 250, 80)).toBe(154);
    });

    it("never scrolls before the start", () => {
        expect(clearOfFades(0, 300, 10, 5, 40)).toBe(0);
    });
});

describe("markSides", () => {
    const row = (scrollWidth: number, clientWidth: number, scrollLeft: number) => {
        const element = document.createElement("div");
        Object.defineProperty(element, "scrollWidth", { value: scrollWidth });
        Object.defineProperty(element, "clientWidth", { value: clientWidth });
        element.scrollLeft = scrollLeft;
        Object.defineProperty(element, "scrollLeft", { value: scrollLeft });
        markSides(element);
        return [...element.classList];
    };

    it("fades nothing on a row that fits", () => {
        expect(row(300, 300, 0)).toEqual([]);
    });

    it("fades the side where more is hidden", () => {
        expect(row(500, 300, 0)).toEqual(["look-fade-right"]);
        expect(row(500, 300, 200)).toEqual(["look-fade-left"]);
        expect(row(500, 300, 100)).toEqual(["look-fade-left", "look-fade-right"]);
    });
});

describe("the side scroll's styles", () => {
    // A card uses the short names for parts of its own, so a shared rule on one would restyle them.
    it("style only classes that start with look-", () => {
        const text = sideScrollStyles.cssText.replace(/\/\*[\s\S]*?\*\//g, "");
        const classes = text.match(/\.[A-Za-z_][\w-]*/g) ?? [];
        expect(classes.length).toBeGreaterThan(0);
        expect(classes.filter((name) => !name.startsWith(".look-"))).toEqual([]);
    });
});
