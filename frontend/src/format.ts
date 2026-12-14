/** Numbers and dates as the user's Home Assistant writes them. */
import type { HomeAssistant } from "./hass";
import { browserLanguage } from "./localize/localize";

export function languageOf(hass: HomeAssistant | undefined): string {
    return hass?.locale?.language ?? hass?.language ?? browserLanguage();
}

/**
 * The locales Home Assistant's number format setting asks for, as its own frontend reads it: `numberFormatToLocale`, except
 * none, which `formatNumberToParts` writes in en-US without grouping.
 */
function numberLocale(format: string | undefined, language: string): string | string[] | undefined {
    switch (format) {
        case "comma_decimal":
            return ["en-US", "en"];
        case "decimal_comma":
            return ["de", "es", "it"];
        case "space_comma":
            return ["fr", "sv", "cs"];
        case "quote_decimal":
            return ["de-CH"];
        case "none":
            return "en-US";
        case "system":
            return undefined;
        default:
            return language;
    }
}

/** A formatter is slow to make and the chart redraws on every move of the pointer, so each kind is made once. */
const made = new Map<string, Intl.NumberFormat | Intl.DateTimeFormat>();
function once<T extends Intl.NumberFormat | Intl.DateTimeFormat>(key: string, make: () => T): T {
    const known = made.get(key) ?? make();
    made.set(key, known);
    return known as T;
}

/** A number with that many decimals, and with `signed` its sign unless it is zero. */
export function formatNumber(hass: HomeAssistant | undefined, value: number, digits: number, signed = false): string {
    const language = languageOf(hass);
    const format = hass?.locale?.number_format;
    return once(
        `${language}|${format}|${digits}|${signed}`,
        () =>
            new Intl.NumberFormat(numberLocale(format, language), {
                minimumFractionDigits: digits,
                maximumFractionDigits: digits,
                useGrouping: format === "none" ? false : undefined,
                signDisplay: signed ? "exceptZero" : "auto",
            }),
    ).format(value);
}

/** The percent sign, after a space in the languages that have one, as the frontend's `blankBeforePercent` has it. */
export function percentSign(hass: HomeAssistant | undefined): string {
    return ["cs", "de", "fi", "fr", "sk", "sv"].includes(languageOf(hass)) ? " %" : "%";
}

/** The days are kept as their noon in UTC, so they are written in UTC too. */
function formatDate(hass: HomeAssistant | undefined, day: string, kind: string, options: Intl.DateTimeFormatOptions): string {
    const language = languageOf(hass);
    return once(`${language}|${kind}`, () => new Intl.DateTimeFormat(language, { ...options, timeZone: "UTC" })).format(
        Date.parse(`${day}T12:00:00Z`),
    );
}

export function formatDay(hass: HomeAssistant | undefined, day: string): string {
    return formatDate(hass, day, "day", { day: "numeric", month: "numeric" });
}

export function formatFullDay(hass: HomeAssistant | undefined, day: string): string {
    return formatDate(hass, day, "full", { day: "numeric", month: "numeric", year: "numeric" });
}

/** A month's short name, with the year on January. */
export function formatMonth(hass: HomeAssistant | undefined, day: string): string {
    const month = formatDate(hass, day, "month", { month: "short" }).replace(".", "");
    return day.slice(5, 7) === "01" ? `${month} ${day.slice(2, 4)}` : month;
}

/** Today as YYYY-MM-DD in Home Assistant's time zone. */
export function todayIn(timeZone: string | undefined): string {
    return once(
        `today|${timeZone}`,
        () => new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }),
    ).format(Date.now());
}
