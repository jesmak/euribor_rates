import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import "../src/euribor-card";
import type { EuriborCard } from "../src/euribor-card";
import { rateSensors } from "../src/data";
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
        expect(texts(element, ".look-message")).toEqual(["The rates are not available right now"]);
        expect(element.getGridOptions().rows).toBe(8);
    });

    it("open the sensor tapped, or chosen with the keyboard, and so does the rate", async () => {
        const opened: unknown[] = [];
        const listen = (element: EuriborCard) =>
            element.addEventListener("hass-more-info", (event) => opened.push((event as CustomEvent).detail.entityId));
        const element = await card({}, hass(2));
        listen(element);
        element.renderRoot.querySelectorAll<HTMLElement>(".tile")[1].click();
        element.renderRoot.querySelector<HTMLElement>(".reading")?.click();
        const rows = await card({}, hass(3));
        listen(rows);
        rows.renderRoot.querySelectorAll<HTMLElement>(".loan")[2].dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
        expect(opened).toEqual(["sensor.loan_2", RATE, "sensor.loan_3"]);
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

    it("shows a title given as a number", async () => {
        expect(texts(await card({ title: 2026 as unknown as string }), ".look-title")).toEqual(["2026"]);
    });

    it("says when the rate is old in place of its day", async () => {
        expect(texts(await card(), ".look-sub")).toEqual(["Rate of 12/11"]);
        vi.setSystemTime(new Date("2026-12-20T09:00:00Z"));
        expect(texts(await card(), ".look-sub.warn")).toEqual([]);
        vi.setSystemTime(new Date("2026-12-20T16:00:00Z"));
        expect(texts(await card(), ".look-sub.warn")).toEqual(["Published 6 days ago"]);
    });
});

describe("a problem", () => {
    /** The state with the rate sensor as given in its place, or gone. */
    const instead = (change?: Partial<HassEntity>, entry: Partial<EntityRegistryEntry> = {}): HomeAssistant => {
        const state = hass(1);
        state.states[RATE] = change && { entity_id: RATE, state: "3.3", attributes: {}, ...change };
        state.entities![RATE] = { ...state.entities![RATE]!, ...entry };
        return state;
    };

    it.each<[string, Partial<EuriborCardConfig>, HomeAssistant, string]>([
        ["nothing chosen", { entity: "" }, hass(), "Select a Euribor maturity in the card's settings"],
        ["a sensor that isn't there", {}, instead(), `Sensor not found ${RATE}`],
        ["a sensor that is unavailable", {}, instead({ state: "unavailable" }), "The rates are not available right now"],
        [
            "another integration's sensor",
            {},
            instead({}, { platform: "template" }),
            `The selected sensor is not a Euribor maturity ${RATE}`,
        ],
        [
            "the maturity's history sensor, even when unavailable",
            {},
            instead({ state: "unavailable" }, { translation_key: "history" }),
            `The selected sensor is not a Euribor maturity ${RATE}`,
        ],
        [
            "a loan, which has a maturity too",
            { entity: "sensor.loan_1" },
            hass(1),
            "The selected sensor is not a Euribor maturity sensor.loan_1",
        ],
        [
            "an unavailable loan, which nothing tells from a maturity",
            { entity: "sensor.loan_1" },
            (() => {
                const state = hass(1);
                state.states["sensor.loan_1"] = { entity_id: "sensor.loan_1", state: "unavailable", attributes: {} };
                return state;
            })(),
            "The rates are not available right now",
        ],
        [
            "the ECB's rate",
            {},
            instead({ attributes: { effective_date: "2026-06-11" } }),
            `The selected sensor is not a Euribor maturity ${RATE}`,
        ],
    ])("with %s says so in both layouts, and reads no history", async (_name, config, state, message) => {
        for (const layout of ["full", "line"] as const) {
            const element = await card({ layout, ...config }, state);
            expect(texts(element, ".look-message")).toEqual([message]);
            expect(element.renderRoot.querySelector(".look-header, .chart, .ranges")).toBeNull();
        }
        expect(state.callWS).not.toHaveBeenCalled();
    });

    it("has over it only the icon and title the configuration has", async () => {
        const element = await card({ title: "Rates", icon: "mdi:percent-outline" }, instead());
        expect(texts(element, ".look-header")).toEqual(["Rates"]);
        expect(element.renderRoot.querySelector<HTMLElement & { icon: string }>(".look-disc ha-icon")?.icon).toBe("mdi:percent-outline");
        expect(element.renderRoot.querySelector(".reading, .look-sub")).toBeNull();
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

    it("keeps the whole card open when a press in it ends beside it", async () => {
        const element = await card({ layout: "line" });
        element.renderRoot.querySelector<HTMLElement>(".look-line")?.click();
        const dialog = element.renderRoot.querySelector("dialog")!;
        expect(dialog.open).toBe(true);
        const press = (target: Element, clientX: number) =>
            target.dispatchEvent(new PointerEvent("pointerdown", { clientX, bubbles: true }));
        press(dialog.firstElementChild!, 0);
        dialog.dispatchEvent(new MouseEvent("click", { clientX: 50 }));
        expect(dialog.open).toBe(true);
        press(dialog, 50);
        dialog.dispatchEvent(new MouseEvent("click", { clientX: 50 }));
        expect(dialog.open).toBe(false);
    });

    it("closes the whole card when it leaves the page, so it doesn't come back open", async () => {
        const element = await card({ layout: "line" });
        element.renderRoot.querySelector<HTMLElement>(".look-line")?.click();
        const dialog = element.renderRoot.querySelector("dialog")!;
        expect(dialog.open).toBe(true);
        element.remove();
        expect(dialog.open).toBe(false);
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

    describe("is read only as far back as the layout draws", () => {
        /** The card's state with the ECB's rate and its history. */
        const withEcb = (): HomeAssistant => {
            const state = hass();
            state.states["sensor.ecb"] = { entity_id: "sensor.ecb", state: "2.0", attributes: { effective_date: "2025-06-11" } };
            state.states["sensor.ecb_history"] = { entity_id: "sensor.ecb_history", state: "2026-12-11", attributes: {} };
            state.entities = {
                ...state.entities,
                "sensor.ecb": { entity_id: "sensor.ecb", device_id: "ecb", platform: "euribor_rates" },
                "sensor.ecb_history": {
                    entity_id: "sensor.ecb_history",
                    device_id: "ecb",
                    platform: "euribor_rates",
                    translation_key: "history",
                },
            };
            return state;
        };
        const asked = async (config: Partial<EuriborCardConfig>) => {
            const state = withEcb();
            await card(config, state);
            const [message] = vi.mocked(state.callWS!).mock.calls.find(([sent]) => sent.type === "recorder/statistics_during_period")!;
            return [message.start_time, message.statistic_ids];
        };

        it("the whole history and the ECB's where a range can be chosen", async () => {
            expect(await asked({})).toEqual(["1998-12-30T00:00:00Z", [HISTORY, "sensor.ecb_history"]]);
        });

        it("the range kept a week back, and no ECB when it isn't shown", async () => {
            expect(await asked({ show_ranges: false, range: "2y", ecb: "none" })).toEqual(["2024-12-07T00:00:00Z", [HISTORY]]);
        });

        it("the maturity's length back from the newest rate for the line", async () => {
            expect(await asked({ layout: "line" })).toEqual(["2025-12-04T00:00:00Z", [HISTORY]]);
        });
    });
});

it("a sensor added to the registry is found, though the earlier registry was gone through already", async () => {
    const state = hass();
    expect(rateSensors(state)).toEqual([RATE]);
    const other = "sensor.euribor_3_months";
    const added: HomeAssistant = {
        ...state,
        states: { ...state.states, [other]: { entity_id: other, state: "2.1", attributes: { latest_rate: 2.1, maturity: "3 months" } } },
        entities: { ...state.entities, [other]: { entity_id: other, device_id: "other", platform: "euribor_rates" } },
    };
    expect(rateSensors(added)).toEqual([RATE, other]);
});

describe("a chart without a line", () => {
    const sized = () => {
        vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(460);
        vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(190);
    };
    const answering = (answer: () => Promise<unknown>) => {
        const state = hass(1);
        state.callWS = vi.fn(answer) as unknown as HomeAssistant["callWS"];
        return state;
    };

    it("says why in place of its legend", async () => {
        sized();
        vi.spyOn(console, "error").mockImplementation(() => undefined);
        const failed = await card(
            {},
            answering(() => Promise.reject(new Error("down"))),
        );
        expect(texts(failed, ".plot .look-message")).toEqual(["The history is not available right now"]);
        expect(failed.renderRoot.querySelector(".look-legend")).toBeNull();
        const empty = await card(
            {},
            answering(() => Promise.resolve({})),
        );
        expect(texts(empty, ".plot .look-message")).toEqual(["No data"]);
        const disabled = hass();
        delete disabled.entities![HISTORY];
        expect(texts(await card({}, disabled), ".plot .look-message")).toEqual(["No data"]);
    });

    it("says nothing while the history is read, nor when there is one", async () => {
        sized();
        const reading = await card(
            {},
            answering(() => new Promise(() => undefined)),
        );
        expect(reading.renderRoot.querySelector(".look-message")).toBeNull();
        const drawn = await card({}, hass(1));
        expect(drawn.renderRoot.querySelector(".look-message")).toBeNull();
        expect(drawn.renderRoot.querySelector(".look-legend")).not.toBeNull();
    });

    it("keeps the history it has when a newer one can't be read", async () => {
        sized();
        vi.spyOn(console, "error").mockImplementation(() => undefined);
        const state = hass(1);
        const element = await card({}, state);
        vi.mocked(state.callWS!).mockClear().mockRejectedValue(new Error("down"));
        element.hass = { ...state, states: { ...state.states, [HISTORY]: { ...state.states[HISTORY]!, state: "2026-12-14" } } };
        await settle(element);
        expect(state.callWS).toHaveBeenCalled();
        expect(element.renderRoot.querySelector(".look-message")).toBeNull();
        expect(element.renderRoot.querySelector(".plot .rate")).not.toBeNull();
    });

    describe("once another maturity is chosen", () => {
        const OTHER = "sensor.euribor_6_months";

        /** A card whose maturity was changed to one with a history sensor or without, after its first reads and before the next. */
        const switched = async (first: () => Promise<unknown>, next: () => Promise<unknown>, withHistory = true) => {
            sized();
            vi.spyOn(console, "error").mockImplementation(() => undefined);
            const state = hass();
            const copy = (from: string, to: string) => {
                state.states[to] = { ...state.states[from]!, entity_id: to };
                state.entities![to] = { ...state.entities![from]!, entity_id: to, device_id: "other" };
            };
            copy(RATE, OTHER);
            if (withHistory) {
                copy(HISTORY, `${OTHER}_history`);
            }
            const answer = state.callWS as unknown as () => Promise<unknown>;
            state.callWS = vi.fn(first === good ? answer : first) as unknown as HomeAssistant["callWS"];
            const element = await card({}, state);
            element.hass = { ...state, callWS: vi.fn(next) as unknown as HomeAssistant["callWS"] };
            element.setConfig({ type: "custom:euribor-card", entity: OTHER });
            await settle(element);
            return element;
        };
        const good = () => Promise.resolve();
        const down = () => Promise.reject(new Error("down"));
        const never = () => new Promise(() => undefined);

        it.each<[string, () => Promise<unknown>, boolean, string[]]>([
            ["while its own is read", never, true, []],
            ["when its own can't be read", down, true, ["The history is not available right now"]],
            ["when it has no history sensor", down, false, ["No data"]],
        ])("never shows the earlier one's line %s", async (_name, next, withHistory, message) => {
            const element = await switched(good, next, withHistory);
            expect(element.renderRoot.querySelector(".plot .rate")).toBeNull();
            expect(texts(element, ".plot .look-message")).toEqual(message);
        });

        it("forgets that the earlier one's read failed", async () => {
            expect(texts(await switched(down, never), ".plot .look-message")).toEqual([]);
            expect(texts(await switched(down, down, false), ".plot .look-message")).toEqual(["No data"]);
        });

        it("leaves out an answer that comes for the earlier one", async () => {
            let answer: (rows: unknown) => void = () => undefined;
            const element = await switched(() => new Promise((resolve) => (answer = resolve)), never, false);
            answer({
                [HISTORY]: [
                    { start: Date.parse("2026-12-10T22:00:00Z"), mean: 3.3 },
                    { start: Date.parse("2026-12-11T22:00:00Z"), mean: 3.4 },
                ],
            });
            await settle(element);
            expect(element.renderRoot.querySelector(".plot .rate")).toBeNull();
            expect(texts(element, ".plot .look-message")).toEqual(["No data"]);
        });
    });
});

it("is at most one section wide", async () => {
    for (const layout of ["full", "line"] as const) {
        expect((await card({ layout })).getGridOptions()).toMatchObject({ columns: 12, min_columns: 12, max_columns: 12 });
    }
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
