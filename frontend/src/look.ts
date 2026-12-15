/**
 * The looks the cards share, one fragment for each part. A card lists the fragments it uses before its own styles, and
 * overrides one in its own styles only with the reason in a comment. Every class here starts with `look-`, as the cards
 * use the short names for parts of their own. The file is copied as it is between the cards, so it holds parts a card
 * may not have.
 *
 * Each fragment is made inside a function marked pure. esbuild keeps a bare css`` template in the bundle of a card that
 * never uses it, as it can't tell that the tag has no side effects.
 */
import { css, html, nothing } from "lit";
import type { TemplateResult } from "lit";

/**
 * The header row, always 32 px high, so the titles of cards side by side line up: `look-header` holds an optional
 * `look-disc` with an icon in it, the `look-title` and one thing at its right. A smaller text that belongs to the title
 * is a `look-sub` right after the row. A card with one overall state sets `--look-state` to that state's colour on the
 * disc.
 */
export const lookHeader = /* @__PURE__ */ (() => css`
    .look-header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 32px;
        min-width: 0;
    }

    .look-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 20px;
        line-height: 24px;
        font-weight: 400;
        color: var(--primary-text-color);
    }

    /* Flex boxes without a line height: an inline icon's line box sits it below the disc's centre. */
    .look-disc {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 16%, transparent);
        color: var(--look-state, var(--state-icon-color, var(--secondary-text-color)));
        --mdc-icon-size: 20px;
    }

    .look-disc ha-icon {
        display: flex;
    }

    /* The title's 24 px line ends 4 px above the row's end, so this line starts 2 px under it. */
    .look-sub {
        flex: none;
        min-width: 0;
        margin-top: -2px;
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    /* Indented to the title: the disc and the gap. */
    .look-header:has(.look-disc) + .look-sub {
        padding-inline-start: 40px;
    }
`)();

/**
 * A part that scrolls, `look-scroll`. The scrollbar's room is always kept, in the card's side padding, so the content is
 * as wide scrolling as not. The bar is in the padding's middle, but keeps at least 6 px from the content, as a row's lit
 * area reaches 4 px past its text and its focus ring 2 px more. In a 12 px padding the bar is so 2 px off its middle.
 * The padding is `--look-pad`, 16 px unless the card sets another, and `--look-bar` is what the bar takes, which
 * `markBar` measures.
 *
 * Chrome ignores a hand-styled bar once scrollbar-width or scrollbar-color is set, and Home Assistant sets the colour on
 * the page, which is inherited. So the colour is reset here, and both are left to the browsers that have nothing else.
 */
export const lookScroll = /* @__PURE__ */ (() => css`
    .look-scroll {
        overflow-y: auto;
        scrollbar-gutter: stable;
        scrollbar-color: auto;
        --look-before-bar: max(6px, (var(--look-pad, 16px) - var(--look-bar, 0px)) / 2);
        margin-inline-end: calc(-1 * (var(--look-before-bar) + var(--look-bar, 0px)));
        padding-inline-end: var(--look-before-bar);
    }

    .look-scroll::-webkit-scrollbar {
        width: 4px;
    }

    .look-scroll::-webkit-scrollbar-thumb {
        border-radius: 999px;
        background: color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
    }

    .look-scroll::-webkit-scrollbar-thumb:hover {
        background: var(--secondary-text-color);
    }

    /* While a fold slides, set by the card on an ancestor, the thumb would change size on every frame. */
    .look-sliding .look-scroll::-webkit-scrollbar-thumb {
        background: transparent;
    }

    @supports not selector(::-webkit-scrollbar) {
        .look-scroll {
            scrollbar-width: thin;
            scrollbar-color: color-mix(in srgb, var(--secondary-text-color) 45%, transparent) transparent;
        }
    }
`)();

/**
 * Tells the styles what a scrollbar takes of the card's scrollers, as `--look-bar` on the card's element: 0 where
 * scrollbars lie over the content or the scroller hides its bar. Called after each render, with any one of the card's
 * `look-scroll` parts, as they all get the same bar.
 */
export function markBar(host: HTMLElement, scroller: HTMLElement | null | undefined): void {
    host.style.setProperty("--look-bar", `${scroller ? scroller.offsetWidth - scroller.clientWidth : 0}px`);
}

/**
 * Scrolls a scroller as little as shows a part that opened under its edge: down until `last` ends inside it, but never
 * so far that `first`, the line that opened it, leaves the top.
 */
export function revealIn(scroller: HTMLElement, first: HTMLElement, last: HTMLElement): void {
    const box = scroller.getBoundingClientRect();
    const down = Math.min(last.getBoundingClientRect().bottom - box.bottom, first.getBoundingClientRect().top - box.top);
    if (down > 0) {
        scroller.scrollBy({ top: down, behavior: "smooth" });
    }
}

/**
 * Pills that choose: a `look-pills` row of `look-pill` buttons, the chosen one with `on`. They change the data one part
 * of the card shows, or choose among a number of things that varies.
 */
export const lookPills = /* @__PURE__ */ (() => css`
    .look-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
    }

    .look-pill {
        font: inherit;
        font-size: 12px;
        line-height: 18px;
        border: 1px solid var(--divider-color);
        background: none;
        color: var(--primary-text-color);
        border-radius: 999px;
        padding: 3px 10px;
        white-space: nowrap;
        cursor: pointer;
    }

    .look-pill.on {
        border-color: var(--primary-color);
        color: var(--primary-color);
        background: color-mix(in srgb, var(--primary-color) 12%, transparent);
    }

    .look-pill:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
    }

    @media (hover: hover) {
        .look-pill:not(.on):hover {
            border-color: var(--secondary-text-color);
        }
    }
`)();

/**
 * A card in one row of a sections view, 56 px whatever it says: `look-line` holds a `look-disc`, the `look-line-main`
 * text, the `look-line-rest` from `lineRest()` at its right, and optionally a button with its text in a
 * `look-line-label`. The main text has the first claim on the room. The rest is in words while they fit, then as icons
 * with their counts, then left out, and the button drops its label when the main text would be cut, all as
 * `measureLine()` decides after each render. Its result goes on the row as `look-fit-icons`, `look-fit-none` and
 * `look-line-iconic`. A line that is inside its card rather than the card itself is also `look-line-inset`.
 */
export const lookLine = /* @__PURE__ */ (() => css`
    .look-line {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 10px;
        box-sizing: border-box;
        height: 56px;
        padding: 12px;
    }

    /* A line inside a card of 56 px, rather than the card itself, has what the card's border leaves, or it runs past the
       card's inside and its content sits below the middle. A panel view and some themes set the border's width to a 0
       without a unit, which makes the sum invalid, so the least height fills the card where a line has no disc. */
    .look-line.look-line-inset {
        height: calc(56px - 2 * var(--ha-card-border-width, 1px));
        min-height: min(56px, 100%);
    }

    .look-line-main {
        flex: 0 1 auto;
        min-width: 0;
        font-size: 16px;
        line-height: 24px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* Its basis is 0, so the main text has the first claim on the room. The words and the icons lie in one cell, the
       hidden one keeping its width, so each can be measured whichever is shown. */
    .look-line-rest {
        flex: 1 1 0;
        min-width: 0;
        display: grid;
        justify-items: end;
        font-size: 13px;
        line-height: 20px;
        color: var(--secondary-text-color);
    }

    .look-rest-long,
    .look-rest-short {
        grid-area: 1 / 1;
        max-width: 100%;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .look-rest-short {
        display: flex;
        align-items: center;
        gap: 10px;
        visibility: hidden;
    }

    .look-fit-icons .look-rest-long,
    .look-fit-none .look-rest-long {
        visibility: hidden;
    }

    .look-fit-icons .look-rest-short {
        visibility: visible;
    }

    .look-rest-item {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        --mdc-icon-size: 16px;
    }

    .look-rest-item ha-icon {
        display: flex;
    }

    /* A part that is only an icon, in the words before the rest. */
    .look-rest-icon {
        display: inline-flex;
        vertical-align: -3px;
        margin-inline-end: 6px;
        --mdc-icon-size: 16px;
    }

    .look-rest-short .look-rest-icon {
        margin-inline-end: 0;
    }

    /* Hidden but still laid out, out of the flow at the row's end, so measureLine() can read the room it needs. */
    .look-line-iconic .look-line-label {
        position: absolute;
        inset-inline-end: 0;
        visibility: hidden;
        white-space: nowrap;
        pointer-events: none;
    }
`)();

/** One thing a line says after its main text. */
export interface LinePart {
    /** In words. A part without words is its icon there, before the rest. */
    long?: string;
    /** Beside its icon, where the words don't fit. A part without an icon is left out there. */
    short?: string | number;
    icon?: string;
    /** A class of the card's own, for its colour. */
    tone?: string;
    /** Left out of the icons, the first thing to go. */
    minor?: boolean;
    /** The tooltip, the words by default. */
    title?: string;
}

/** How a line's rest is shown, and whether its button keeps its text. */
export interface LineFit {
    rest: "words" | "icons" | "none";
    label: boolean;
}

/** The rest of a line in words and as icons, both laid out so `measureLine()` can measure each. */
export function lineRest(parts: LinePart[], fit: LineFit): TemplateResult {
    const icon = (part: LinePart) => {
        const title = part.title ?? part.long ?? "";
        return html`<ha-icon
            class="look-rest-icon ${part.tone ?? ""}"
            icon=${part.icon ?? ""}
            title=${title}
            aria-label=${title}
        ></ha-icon>`;
    };
    const worded = parts.filter((part) => part.long);
    return html`<span class="look-line-rest">
        <span class="look-rest-long" aria-hidden=${fit.rest === "words" ? "false" : "true"}
            >${parts.filter((part) => !part.long && part.icon).map(icon)}${worded.map(
                (part, index) =>
                    html`${index ? " · " : ""}<span class=${part.tone ?? ""} title=${part.title ?? nothing}>${part.long}</span>`,
            )}</span
        >
        <span class="look-rest-short" aria-hidden=${fit.rest === "icons" ? "false" : "true"}>
            ${parts
                .filter((part) => part.icon && !part.minor)
                .map((part) =>
                    part.long || part.short !== undefined
                        ? html`<span
                              class="look-rest-item ${part.tone ?? ""}"
                              title=${part.title ?? part.long ?? ""}
                              aria-label=${part.title ?? part.long ?? ""}
                              ><ha-icon icon=${part.icon!}></ha-icon>${part.short ?? nothing}</span
                          >`
                        : icon(part),
                )}
        </span>
    </span>`;
}

/** Room for a measure read in fractions of a pixel, smaller than the 1/64 px a browser lays out in. */
const SLACK_PX = 0.01;
/**
 * The room a dropped label needs beyond its own text before it comes back: what the button's padding, icon and gap add
 * over its icon alone, with some to spare. Without it, a label that came back would cut the main text and drop again,
 * on and off.
 */
const LABEL_ROOM_PX = 24;

/**
 * How a line fits, measured after a render with `drawn`, what that render showed: the button keeps its text while the
 * main text isn't cut by it, and gets it back once the rest has the text's room to give, as the text comes first. The rest is in words
 * while they fit, then as icons while those fit, then left out. A card renders again when the result differs.
 */
export function measureLine(root: ParentNode, drawn: LineFit): LineFit {
    const cut = (part: HTMLElement | null) => !!part && part.scrollWidth > part.clientWidth + SLACK_PX;
    const empty = (part: HTMLElement | null) => !part || (!part.textContent?.trim() && !part.childElementCount);
    const main = root.querySelector<HTMLElement>(".look-line-main");
    const text = root.querySelector<HTMLElement>(".look-line-label");
    // Without a button the next one starts with its text, and is measured once drawn.
    let label = true;
    if (text && main) {
        if (drawn.label) {
            label = !cut(main);
        } else {
            // The rest takes what the main text and the button leave, so its width is the room the text would have.
            const free = root.querySelector<HTMLElement>(".look-line-rest")?.clientWidth ?? 0;
            label = !cut(main) && free >= text.offsetWidth + LABEL_ROOM_PX;
        }
    }
    const long = root.querySelector<HTMLElement>(".look-rest-long");
    const short = root.querySelector<HTMLElement>(".look-rest-short");
    const rest = empty(long) || !cut(long) ? "words" : !empty(short) && !cut(short) ? "icons" : "none";
    return { rest, label };
}

/**
 * A chart's plot, `look-plot`: its border, ground and corners, clipping what it holds. What it draws goes on top, and a
 * `look-plate` over that holds the scale's numbers, a `look-plate look-legend` the legend, each placed by the card. Where
 * room is tight, the hours go inside the plot along its bottom in a `look-axis-in`, one span each, the first at the
 * plot's start and the last at its end. A card sets `--plot-border`, `--plot-ground` and `--plot-radius` to differ.
 */
export const lookPlot = /* @__PURE__ */ (() => css`
    .look-plot {
        position: relative;
        box-sizing: border-box;
        overflow: hidden;
        border: 1px solid var(--plot-border, color-mix(in srgb, var(--secondary-text-color) 22%, transparent));
        border-radius: var(--plot-radius, 7px);
        background: var(--plot-ground, color-mix(in srgb, var(--secondary-text-color) 6%, transparent));
    }

    .look-plate {
        position: absolute;
        padding: 0 3px;
        border-radius: 3px;
        font-size: 10.5px;
        line-height: 15px;
        white-space: nowrap;
        color: var(--secondary-text-color);
        background: color-mix(in srgb, var(--card-background-color, #fff) 85%, transparent);
        pointer-events: none;
    }

    .look-plate.look-legend {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 0 5px;
        font-size: 11px;
        line-height: 18px;
    }

    .look-axis-in {
        position: absolute;
        inset: auto 3px 3px;
        height: 15px;
        pointer-events: none;
    }

    .look-axis-in > .look-plate {
        bottom: 0;
        transform: translateX(-50%);
    }

    .look-axis-in > .look-plate:first-child {
        transform: none;
    }

    .look-axis-in > .look-plate:last-child {
        transform: translateX(-100%);
    }
`)();

/**
 * The tooltip box over a chart or a part, `look-tip`, placed by the card. It takes no pointer, so the pointer under it
 * keeps moving over what it describes.
 */
export const lookTip = /* @__PURE__ */ (() => css`
    .look-tip {
        position: absolute;
        z-index: 2;
        box-sizing: border-box;
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        white-space: nowrap;
        pointer-events: none;
    }

    .look-tip[hidden] {
        display: none;
    }
`)();

/** The least width of a `look-dialog`, and how far it keeps from the window's edges. */
const DIALOG_MIN_PX = 320;
const DIALOG_EDGE_PX = 8;

/**
 * A line's dialog, `look-dialog` on a `<dialog>` opened with `showModal()` and placed by `placeDialog()`. It is drawn in
 * the top layer, where no column or card clips it, as a card of its own over the line it was opened from.
 */
export const lookDialog = /* @__PURE__ */ (() => css`
    .look-dialog {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        flex-direction: column;
        max-height: min(70vh, 480px);
        border: 1px solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
        border-radius: var(--ha-card-border-radius, 12px);
        background:
            linear-gradient(
                var(--ha-card-background, var(--card-background-color, #fff)),
                var(--ha-card-background, var(--card-background-color, #fff))
            ),
            var(--primary-background-color, #fff);
        color: var(--primary-text-color);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
        animation: look-dialog-in var(--ha-animation-duration-normal, 250ms) ease;
    }

    .look-dialog[open] {
        display: flex;
    }

    .look-dialog::backdrop {
        background: rgba(0, 0, 0, 0.2);
    }

    @keyframes look-dialog-in {
        from {
            opacity: 0;
            transform: scale(0.97);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .look-dialog {
            animation: none;
        }
    }
`)();

/**
 * Places a line's dialog over the line it was opened from: as wide as the line, or 320 px on a narrower one, from the
 * line's top, or ending at its bottom where there is no room under it, always inside the window. Called once it is open,
 * and again on every scroll and resize while it is, so it follows the line.
 */
export function placeDialog(dialog: HTMLElement, line: HTMLElement): void {
    const box = line.getBoundingClientRect();
    const width = Math.min(Math.max(box.width, DIALOG_MIN_PX), window.innerWidth - 2 * DIALOG_EDGE_PX);
    dialog.style.width = `${width}px`;
    dialog.style.left = `${Math.min(Math.max(box.left, DIALOG_EDGE_PX), window.innerWidth - width - DIALOG_EDGE_PX)}px`;
    const height = dialog.offsetHeight;
    const top = box.top + height <= window.innerHeight - DIALOG_EDGE_PX ? box.top : box.bottom - height;
    dialog.style.top = `${Math.max(top, DIALOG_EDGE_PX)}px`;
}
