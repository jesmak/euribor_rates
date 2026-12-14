import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import "../src/euribor-card";
import type { EuriborCard } from "../src/euribor-card";
import type { EntityRegistryEntry, HassEntity, HomeAssistant } from "../src/hass";
import type { EuriborCardConfig } from "../src/types";

const RATE = "sensor.euribor_12_months";
const HISTORY = `${RATE}_history`;

function hass(loans = 0): HomeAssistant {
    const states: Record<string, HassEntity> = {};
    const entities: Record<string, EntityRegistryEntry> = {};
    const add = (entity_id: string, device_id: string, state: string, attributes = {}, translation_key?: string) => {
        states[entity_id] = { entity_id, state, attributes };
        entities[entity_id] = { entity_id, device_id, platform: "euribor_rates", translation_key };
    };
    add(RATE, "maturity", "3.3", {
        latest_rate: 3.3,
        latest_date: "2026-12-11",
        maturity: "12 months",
        friendly_name: "Euribor 12 months",
    });
    add(HISTORY, "maturity", "2026-12-11", {}, "history");
    add(`${RATE}_published`, "maturity", "2026-12-14T09:00:00Z", {}, "published");
    for (let index = 1; index <= loans; index++) {
        const id = `sensor.loan_${index}`;
        add(id, id, "3.456", {
            margin: 0.5,
            maturity: "12 months",
            reset_date: "2026-08-27",
            pending: false,
            friendly_name: `Loan ${index}`,
        });
        add(`${id}_rate_today`, id, "3.8", {}, "rate_today");
        add(`${id}_change`, id, "0.344", {}, "change");
        add(`${id}_next_reset`, id, "2027-08-27", {}, "next_reset");
    }
    return {
        states,
        entities,
        locale: { language: "en" },
        config: { time_zone: "UTC" },
        callWS: vi.fn(async (message: Record<string, unknown>) =>
            message.type === "recorder/statistics_during_period"
                ? {
                      [HISTORY]: [
                          { start: "2025-12-01T00:00:00Z", mean: 2.2 },
                          { start: "2025-12-11T00:00:00Z", mean: 2.3 },
                          { start: "2025-12-12T00:00:00Z", mean: 2.4 },
                          { start: "2026-12-11T00:00:00Z", mean: 3.3 },
                      ],
                  }
                : { periods: [] },
        ) as unknown as HomeAssistant["callWS"],
    };
}

async function card(config: Partial<EuriborCardConfig> = {}, state = hass()): Promise<EuriborCard> {
    const element = document.createElement("euribor-card");
    element.setConfig({ type: "custom:euribor-card", entity: RATE, ...config });
    element.hass = state;
    document.body.append(element);
    await settle(element);
    return element;
}

/** Until the statistics read are drawn. */
async function settle(element: EuriborCard): Promise<void> {
    for (let turn = 0; turn < 6; turn++) {
        await element.updateComplete;
        await Promise.resolve();
    }
}

const texts = (element: EuriborCard, selector: string) =>
    [...element.renderRoot.querySelectorAll(selector)].map((part) => part.textContent?.replace(/\s+/g, " ").trim());

beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-14T12:00:00Z") });
});

afterEach(() => {
    document.body.replaceChildren();
    vi.useRealTimers();
    vi.restoreAllMocks();
});

describe("the loans", () => {
    it("are tiles over the chart up to two, and rows under it from three", async () => {
        const order = async (loans: number) =>
            [...(await card({}, hass(loans))).renderRoot.querySelectorAll(".tiles, .chart, .loans")].map((part) => part.classList[0]);
        expect(await order(0)).toEqual(["chart"]);
        expect(await order(2)).toEqual(["tiles", "chart"]);
        expect(await order(3)).toEqual(["chart", "loans"]);
    });

    it("decide the rows asked of a sections view, which stay while the sensors are unavailable", async () => {
        const state = hass(3);
        const element = await card({}, state);
        expect(element.getGridOptions()).toMatchObject({ rows: 8, min_rows: 8, max_rows: 8 });
        element.hass = { ...state, states: { [RATE]: { entity_id: RATE, state: "unavailable", attributes: {} } } };
        await settle(element);
        expect(texts(element, ".message")).toEqual(["The rates aren't available"]);
        expect(element.getGridOptions().rows).toBe(8);
    });

    it("send the action of the sensor tapped", async () => {
        const element = await card({ hold_action: { action: "none" } }, hass(2));
        const sent: unknown[] = [];
        element.addEventListener("hass-action", (event) => sent.push((event as CustomEvent).detail));
        element.renderRoot.querySelectorAll<HTMLElement>(".tile")[1].click();
        element.renderRoot.querySelector<HTMLElement>(".reading")?.click();
        expect(sent).toMatchObject([
            { action: "tap", config: { entity: "sensor.loan_2" } },
            { action: "tap", config: { entity: RATE } },
        ]);
    });
});

describe("a rounded loan", () => {
    const rounded = () => {
        const state = hass(1);
        const loan = state.states["sensor.loan_1"]!;
        loan.state = "4";
        loan.attributes = { ...loan.attributes, rounding_step: 0.125 };
        state.states["sensor.loan_1_reference_rate"] = { entity_id: "sensor.loan_1_reference_rate", state: "3.561", attributes: {} };
        state.entities!["sensor.loan_1_reference_rate"] = {
            entity_id: "sensor.loan_1_reference_rate",
            device_id: "sensor.loan_1",
            platform: "euribor_rates",
            translation_key: "reference_rate",
        };
        return state;
    };

    it("says that the sum of its Euribor and margin is rounded", async () => {
        expect(texts(await card({}, rounded()), ".tile .cut").at(-1)).toContain("Euribor 3.561 + 0.50 ≈ 4.000");
        const plain = rounded();
        plain.states["sensor.loan_1"]!.attributes = { ...plain.states["sensor.loan_1"]!.attributes, rounding_step: 0 };
        expect(texts(await card({}, plain), ".tile .cut").at(-1)).not.toContain("≈");
    });

    it("without a rate has nothing after the sum", async () => {
        const state = rounded();
        state.states["sensor.loan_1"]!.state = "unknown";
        expect(texts(await card({}, state), ".tile .cut").at(-1)).toMatch(/Euribor 3\.561 \+ 0\.50$/);
    });

    it("has its periods read again when its margin or rounding changes, though its rate doesn't", async () => {
        const state = rounded();
        const element = await card({}, state);
        const asked = () => vi.mocked(state.callWS!).mock.calls.filter(([message]) => message.type === "euribor_rates/loan_periods").length;
        expect(asked()).toBe(1);
        const loan = state.states["sensor.loan_1"]!;
        let attributes = loan.attributes;
        for (const [index, change] of [{ margin: 0.45 }, { rounding_step: 0.25 }, { rounding: "down" }].entries()) {
            attributes = { ...attributes, ...change };
            element.hass = { ...state, states: { ...state.states, "sensor.loan_1": { ...loan, attributes } } };
            await settle(element);
            expect(asked()).toBe(index + 2);
        }
    });

    it("has the rate it was rounded to in the tooltip, not the sum", async () => {
        vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(460);
        vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(190);
        const state = rounded();
        const statistics = state.callWS!;
        state.callWS = (async (message: Record<string, unknown>) =>
            message.type === "euribor_rates/loan_periods"
                ? { periods: [{ reset: "2026-08-27", until: "2027-08-27", rate_date: "2026-08-27", rate: 3.561, loan_rate: 4 }] }
                : statistics(message)) as unknown as HomeAssistant["callWS"];
        const element = await card({ range: "all" }, state);
        element.renderRoot.querySelector(".plot")?.dispatchEvent(new KeyboardEvent("keydown", { key: "End" }));
        await element.updateComplete;
        expect(texts(element, ".look-tip > span").at(-1)).toBe("Loan 14.000%");
    });
});

describe("the header", () => {
    it("has the maturity as its title unless another is set, and a space for none", async () => {
        expect(texts(await card(), ".look-title")).toEqual(["Euribor 12 months"]);
        expect(texts(await card({ title: "Rates" }), ".look-title")).toEqual(["Rates"]);
        expect(texts(await card({ title: " " }), ".look-title")).toEqual([""]);
    });

    it("says when the rate is old in place of its day", async () => {
        expect(texts(await card(), ".look-sub")).toEqual(["Rate of 12/11"]);
        vi.setSystemTime(new Date("2026-12-20T09:00:00Z"));
        expect(texts(await card(), ".look-sub.warn")).toEqual([]);
        vi.setSystemTime(new Date("2026-12-20T16:00:00Z"));
        expect(texts(await card(), ".look-sub.warn")).toEqual(["Published 6 days ago"]);
    });
});

describe("the line", () => {
    it("has the rate and its change over the maturity's own length, on one row and without the loans", async () => {
        const state = hass(2);
        const element = await card({ layout: "line" }, state);
        expect(texts(element, ".look-line-main")).toEqual(["Euribor 12 months"]);
        expect(texts(element, ".look-rest-long")).toEqual(["12 mo +1.000"]);
        expect(texts(element, ".line-rate")).toEqual(["3.300%"]);
        expect(element.getGridOptions().rows).toBe(1);
        expect(state.callWS).toHaveBeenCalledTimes(1);
    });

    it("opens the whole card, its loans with it, and leaves its own options behind", async () => {
        const element = await card({ layout: "line", title: "Rates", range: "2y" }, hass(2));
        element.renderRoot.querySelector<HTMLElement>(".look-line")?.click();
        const inner = element.renderRoot.querySelector("euribor-card")!;
        await settle(inner);
        expect(texts(inner, ".look-title")).toEqual(["Euribor 12 months"]);
        expect(inner.renderRoot.querySelectorAll(".tile")).toHaveLength(2);
    });

    it("has the same change over 12 months as the whole card over a year", async () => {
        const [line] = texts(await card({ layout: "line" }), ".look-rest-long");
        const [whole] = texts(await card({ range: "1y" }), ".change");
        expect(line?.replace("12 mo", "change")).toBe(whole);
    });
});

it("another integration's state changes draw nothing, and its own do", async () => {
    const state = hass(1);
    const element = await card({}, state);
    const drawn = vi.spyOn(element as unknown as { render: () => unknown }, "render");
    element.hass = { ...state, states: { ...state.states, "sun.sun": { entity_id: "sun.sun", state: "up", attributes: {} } } };
    await element.updateComplete;
    expect(drawn).not.toHaveBeenCalled();
    element.hass = { ...state, states: { ...state.states, [RATE]: { ...state.states[RATE]!, state: "3.4" } } };
    await element.updateComplete;
    expect(drawn).toHaveBeenCalled();
});

it("a wrong layout or chart height is refused", () => {
    const element = document.createElement("euribor-card");
    const set = (config: object) => () => element.setConfig({ type: "custom:euribor-card", entity: RATE, ...config });
    expect(set({ layout: "tiny" })).toThrow();
    expect(set({ chart_rows: 1 })).toThrow();
    expect(set({ layout: "line", chart_rows: 4 })).not.toThrow();
});

it("a mistyped option is refused with the values it takes", () => {
    const element = document.createElement("euribor-card");
    const set = (config: object) => () => element.setConfig({ type: "custom:euribor-card", entity: RATE, ...config });
    expect(set({ loans_on_chart: "line" })).toThrow("loans_on_chart (lines, markers, none)");
    expect(set({ ecb: "step" })).toThrow("ecb (steps, markers, none)");
    expect(set({ range: "4y" })).toThrow("range (1m, 1y, 2y, 3y, 5y, all)");
    expect(set({ loans: "sensor.loan_1" })).toThrow("loans");
    expect(set({ loans: [], loans_on_chart: "none", ecb: "markers", range: "all" })).not.toThrow();
});

describe("the history", () => {
    const rows = (...days: [string, number][]) => ({ [HISTORY]: days.map(([day, mean]) => ({ start: `${day}T00:00:00Z`, mean })) });
    /** The card's state with the newest rate of a day. */
    const on = (state: HomeAssistant, day: string): HomeAssistant => ({
        ...state,
        states: { ...state.states, [HISTORY]: { ...state.states[HISTORY]!, state: day } },
    });
    const days = (element: EuriborCard) =>
        (element as unknown as { statistics?: { rates: { day: string }[] } }).statistics?.rates.map(({ day }) => day);

    it("is read again when a new day comes, and not otherwise", async () => {
        const state = hass();
        const element = await card({}, state);
        element.hass = { ...state, states: { ...state.states, [RATE]: { ...state.states[RATE]!, state: "3.4" } } };
        await settle(element);
        expect(state.callWS).toHaveBeenCalledTimes(1);
        element.hass = on(state, "2026-12-14");
        await settle(element);
        expect(state.callWS).toHaveBeenCalledTimes(2);
    });

    it("is read again a minute after a failure, not before", async () => {
        const state = hass();
        const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
        const callWS = vi
            .fn()
            .mockRejectedValueOnce(new Error("down"))
            .mockResolvedValue(rows(["2026-12-11", 3.3]));
        state.callWS = callWS as unknown as HomeAssistant["callWS"];
        const element = await card({}, state);
        expect(error).toHaveBeenCalledOnce();
        for (const [seconds, calls] of [
            [30, 1],
            [61, 2],
        ]) {
            vi.setSystemTime(new Date(Date.parse("2026-12-14T12:00:00Z") + seconds * 1000));
            element.hass = on(state, "2026-12-11");
            await settle(element);
            expect(callWS).toHaveBeenCalledTimes(calls);
        }
        expect(days(element)).toEqual(["2026-12-11"]);
    });

    it("that lacks the newest day is read again each minute, a few times at most", async () => {
        const state = on(hass(), "2026-12-14");
        const element = await card({}, state);
        for (let minute = 1; minute <= 10; minute++) {
            vi.setSystemTime(new Date(Date.parse("2026-12-14T12:00:00Z") + minute * 61_000));
            element.hass = { ...state };
            await settle(element);
        }
        expect(state.callWS).toHaveBeenCalledTimes(6);
    });

    it("of an older day never replaces a newer one's, whichever answers last", async () => {
        const state = hass();
        const answers: ((rows: unknown) => void)[] = [];
        state.callWS = vi.fn(() => new Promise((resolve) => answers.push(resolve))) as unknown as HomeAssistant["callWS"];
        const element = await card({}, state);
        element.hass = on(state, "2026-12-14");
        await settle(element);
        answers[1](rows(["2026-12-11", 3.3], ["2026-12-14", 3.4]));
        await settle(element);
        answers[0](rows(["2026-12-11", 3.3]));
        await settle(element);
        expect(days(element)).toEqual(["2026-12-11", "2026-12-14"]);
    });
});

it("pointing at a day draws only the day, with the formatters it has", async () => {
    // The tests' page has no layout, so the plot is given its size.
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(460);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(190);
    const element = await card({ range: "all" }, hass(1));
    const keyed = (key: string) => {
        element.renderRoot.querySelector(".plot")?.dispatchEvent(new KeyboardEvent("keydown", { key }));
        return element.updateComplete;
    };
    await keyed("Home");
    const first = texts(element, ".look-tip b");
    const inner = element as unknown as { input?: unknown };
    const input = inner.input;
    const formatters = vi.spyOn(Intl, "NumberFormat");
    await keyed("End");
    expect(texts(element, ".look-tip b")).not.toEqual(first);
    expect(inner.input).toBe(input);
    expect(formatters).not.toHaveBeenCalled();
});
