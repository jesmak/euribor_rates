/**
 * Rows of buttons that keep to one line and scroll sideways when they don't fit, `look-side-scroll`: their edges fade
 * where more is hidden, a mouse drags them without the drag counting as a click, and a clicked button is scrolled clear
 * of the fade. Touch and trackpads scroll them as the browser does. Its classes start with `look-`, as look.ts's do, so
 * they never meet a card's own.
 */
import { css } from "lit";
import type { ReactiveController, ReactiveControllerHost } from "lit";

/** How far a mouse moves before a press is a drag rather than a click. */
const DRAG_PX = 4;

/** The fades' length, which a clicked button is kept clear of. */
const FADE_PX = 24;

export const sideScrollStyles = /* @__PURE__ */ (() => css`
    .look-side-scroll {
        display: flex;
        flex-wrap: nowrap;
        overflow-x: auto;
        overflow-y: hidden;
        scrollbar-width: none;
        overscroll-behavior-x: contain;
    }
    .look-side-scroll::-webkit-scrollbar {
        display: none;
    }
    .look-side-scroll > * {
        flex: none;
    }
    .look-side-scroll.look-dragging {
        cursor: grabbing;
        user-select: none;
    }
    .look-side-scroll.look-fade-left {
        mask-image: linear-gradient(to right, transparent, #000 ${FADE_PX}px);
    }
    .look-side-scroll.look-fade-right {
        mask-image: linear-gradient(to left, transparent, #000 ${FADE_PX}px);
    }
    .look-side-scroll.look-fade-left.look-fade-right {
        mask-image: linear-gradient(to right, transparent, #000 ${FADE_PX}px, #000 calc(100% - ${FADE_PX}px), transparent);
    }
`)();

/** Marks a row by where its buttons run past its edges. A pixel to spare keeps rounding from showing a fade. */
export function markSides(row: HTMLElement): void {
    const hidden = row.scrollWidth - row.clientWidth;
    row.classList.toggle("look-fade-left", hidden > 1 && row.scrollLeft > 1);
    row.classList.toggle("look-fade-right", hidden > 1 && hidden - row.scrollLeft > 1);
}

/** The scroll position that shows a button whole, clear of the fades, or the current one when it already is. */
export function clearOfFades(rowLeft: number, rowWidth: number, scrollLeft: number, buttonLeft: number, buttonWidth: number): number {
    const start = buttonLeft - rowLeft + scrollLeft;
    if (start - FADE_PX < scrollLeft) return Math.max(0, start - FADE_PX);
    if (start + buttonWidth + FADE_PX > scrollLeft + rowWidth) return start + buttonWidth + FADE_PX - rowWidth;
    return scrollLeft;
}

/** Follows the host's rows given by `rows` after every render, as they come and go with the configuration. */
export class SideScroll implements ReactiveController {
    private readonly followed = new WeakSet<HTMLElement>();
    private readonly resizes =
        typeof ResizeObserver === "undefined"
            ? undefined
            : new ResizeObserver((entries) => entries.forEach((e) => markSides(e.target as HTMLElement)));

    constructor(
        host: ReactiveControllerHost,
        private readonly rows: () => Iterable<HTMLElement>,
    ) {
        host.addController(this);
    }

    public hostUpdated(): void {
        for (const row of this.rows()) {
            if (!this.followed.has(row)) {
                this.followed.add(row);
                this.follow(row);
            }
            markSides(row);
        }
    }

    /** A host moved back into the page observes its rows again, as disconnecting it stopped every observation. */
    public hostConnected(): void {
        for (const row of this.rows()) this.resizes?.observe(row);
    }

    public hostDisconnected(): void {
        this.resizes?.disconnect();
    }

    private follow(row: HTMLElement): void {
        this.resizes?.observe(row);
        row.addEventListener("scroll", () => markSides(row), { passive: true });
        let start: { x: number; left: number; id: number } | undefined;
        let dragged = false;
        row.addEventListener("pointerdown", (event) => {
            if (event.pointerType !== "mouse" || event.button !== 0 || row.scrollWidth <= row.clientWidth) return;
            start = { x: event.clientX, left: row.scrollLeft, id: event.pointerId };
            dragged = false;
        });
        row.addEventListener("pointermove", (event) => {
            if (!start || event.pointerId !== start.id) return;
            const moved = event.clientX - start.x;
            if (!dragged && Math.abs(moved) < DRAG_PX) return;
            if (!dragged) {
                dragged = true;
                // Keeps the drag going outside the row. A pointer the browser no longer knows can't be captured.
                try {
                    row.setPointerCapture(event.pointerId);
                } catch {
                    /* the drag goes on without it */
                }
                row.classList.add("look-dragging");
            }
            row.scrollLeft = start.left - moved;
        });
        const end = () => {
            start = undefined;
            row.classList.remove("look-dragging");
        };
        row.addEventListener("pointerup", end);
        row.addEventListener("pointercancel", end);
        // A drag ends with a click on the button under the pointer, which mustn't count. A real click scrolls its button
        // clear of the fades.
        row.addEventListener(
            "click",
            (event) => {
                if (dragged) {
                    dragged = false;
                    event.stopPropagation();
                    event.preventDefault();
                    return;
                }
                const button = (event.target as HTMLElement).closest("button");
                if (!button || button.parentElement !== row) return;
                const rowBox = row.getBoundingClientRect();
                const box = button.getBoundingClientRect();
                const left = clearOfFades(rowBox.left, row.clientWidth, row.scrollLeft, box.left, box.width);
                const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
                if (left !== row.scrollLeft) row.scrollTo({ left, behavior: still ? "auto" : "smooth" });
            },
            true,
        );
    }
}
