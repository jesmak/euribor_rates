/**
 * What the card shows, found from the maturity's rate sensor: the maturity's other sensors, the loans that follow it and
 * the ECB's rate, by the integration's registry entries and attributes rather than by entity ids, which a user can change
 * and which follow Home Assistant's language.
 */
import type { HassEntity, HomeAssistant } from "./hass";

export const PLATFORM = "euribor_rates";

export interface Loan {
    entity: string;
    name: string;
    rate?: number;
    margin: number;
    maturity: string;
    /** The reset that locked the current rate, which tells when the lock periods change. */
    reset?: string;
    pending: boolean;
    locked?: number;
    /** The step the bank rounds the sum of the locked Euribor and the margin to, 0 for none, and which way. */
    roundingStep: number;
    rounding?: string;
    rateToday?: number;
    change?: number;
    nextReset?: string;
}

export interface Sources {
    rate: HassEntity;
    maturity: string;
    history?: string;
    published?: HassEntity;
    loans: Loan[];
    ecbRate?: HassEntity;
    ecbHistory?: string;
}

const ownByRegistry = new WeakMap<object, string[]>();

/** The integration's entities, looked up again only when the entity registry changes, not at every state change. */
export function ownEntities(hass: HomeAssistant): string[] {
    const registry = hass.entities;
    if (!registry) {
        return [];
    }
    let ids = ownByRegistry.get(registry);
    if (!ids) {
        ids = Object.values(registry)
            .filter((entry) => entry?.platform === PLATFORM)
            .map((entry) => entry!.entity_id);
        ownByRegistry.set(registry, ids);
    }
    return ids;
}

function ownStates(hass: HomeAssistant): HassEntity[] {
    return ownEntities(hass)
        .map((id) => hass.states[id])
        .filter((state): state is HassEntity => !!state);
}

/** The maturities' rate sensors, which are what the card is set to. */
export function rateSensors(hass: HomeAssistant): string[] {
    return ownStates(hass)
        .filter((state) => "latest_rate" in state.attributes)
        .map((state) => state.entity_id)
        .sort();
}

/**
 * Whether the sensor is some other than a maturity's rate. One that is unavailable has no attributes to tell, so then only
 * what the registry says counts: the integration's main sensors, of maturities, loans and the ECB, have no translation key.
 */
export function isOther(hass: HomeAssistant, entity: string): boolean {
    const attributes = hass.states[entity]?.attributes ?? {};
    return (
        platformOf(hass, entity) !== PLATFORM ||
        !!hass.entities?.[entity]?.translation_key ||
        "margin" in attributes ||
        "effective_date" in attributes
    );
}

/** The loans shown are the chosen ones in the order given, or every loan that follows the maturity by name. */
export function sources(hass: HomeAssistant, entity: string, chosen?: string[]): Sources | undefined {
    const rate = hass.states[entity];
    const maturity = rate?.attributes.maturity;
    // A loan's rate sensor has a maturity too, but its rate isn't Euribor's.
    if (!rate || typeof maturity !== "string" || !("latest_rate" in rate.attributes)) {
        return undefined;
    }
    const siblings = (id: string): Record<string, string> => {
        const device = hass.entities?.[id]?.device_id;
        const found: Record<string, string> = {};
        for (const own of ownEntities(hass)) {
            const entry = hass.entities?.[own];
            if (entry && device && entry.device_id === device) {
                found[entry.translation_key ?? ""] = entry.entity_id;
            }
        }
        return found;
    };
    const own = siblings(entity);
    const ecbRate = ownStates(hass).find((state) => "effective_date" in state.attributes);
    return {
        rate,
        maturity,
        history: own.history,
        published: own.published ? hass.states[own.published] : undefined,
        loans: pick(loans(hass, maturity, siblings), chosen),
        ecbRate,
        ecbHistory: ecbRate ? siblings(ecbRate.entity_id).history : undefined,
    };
}

function loans(hass: HomeAssistant, maturity: string, siblings: (id: string) => Record<string, string>): Loan[] {
    const result: Loan[] = [];
    for (const state of ownStates(hass)) {
        if (!("margin" in state.attributes) || state.attributes.maturity !== maturity) {
            continue;
        }
        const own = siblings(state.entity_id);
        const reference = own.reference_rate ? hass.states[own.reference_rate] : undefined;
        const attributes = state.attributes;
        result.push({
            entity: state.entity_id,
            name: hass.formatEntityName?.(state, [{ type: "device" }]) || String(attributes.friendly_name ?? state.entity_id),
            rate: number(state.state),
            margin: Number(attributes.margin),
            maturity,
            reset: day(attributes.reset_date),
            pending: attributes.pending === true,
            locked: number(reference?.state),
            roundingStep: Number(attributes.rounding_step ?? 0),
            rounding: typeof attributes.rounding === "string" ? attributes.rounding : undefined,
            rateToday: number(own.rate_today ? hass.states[own.rate_today]?.state : undefined),
            change: number(own.change ? hass.states[own.change]?.state : undefined),
            nextReset: day(own.next_reset ? hass.states[own.next_reset]?.state : undefined),
        });
    }
    return result.sort((a, b) => a.name.localeCompare(b.name));
}

// A chosen loan that doesn't follow the maturity is left out, as its lock periods would be drawn on another Euribor.
function pick(all: Loan[], chosen?: string[]): Loan[] {
    if (!Array.isArray(chosen)) {
        return all;
    }
    return chosen.map((id) => all.find((loan) => loan.entity === id)).filter((loan): loan is Loan => !!loan);
}

function platformOf(hass: HomeAssistant, entity: string): string | undefined {
    return hass.entities?.[entity]?.platform;
}

function number(value: string | undefined): number | undefined {
    const parsed = value === undefined ? NaN : Number(value);
    return Number.isFinite(parsed) && value !== "" ? parsed : undefined;
}

function day(value: unknown): string | undefined {
    return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined;
}
