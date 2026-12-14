/** Replaced at build time with the integration's version from manifest.json. */
declare const __CARD_VERSION__: string;

export const CARD_VERSION = __CARD_VERSION__;

/** The loans' colours, in the order they show. Each can be changed in a theme. */
const LOAN_COLORS = [
    "var(--euribor-card-loan-1, var(--orange-color, #ff9800))",
    "var(--euribor-card-loan-2, var(--teal-color, #009688))",
    "var(--euribor-card-loan-3, var(--pink-color, #e91e63))",
    "var(--euribor-card-loan-4, var(--purple-color, #926bc7))",
    "var(--euribor-card-loan-5, var(--lime-color, #cddc39))",
];

export const loanColor = (index: number) => LOAN_COLORS[index % LOAN_COLORS.length];

/**
 * The newest rate counts as old after this long since it was published. A rate is published on the next working day, and
 * Spanish holidays move it further. The longest wait is over Easter, from the Wednesday before it to the Tuesday after at
 * the most, which is 143 hours with the clocks moved in between.
 */
export const STALE_HOURS = 150;
