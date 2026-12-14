import { css } from "lit";

import { lookDialog, lookHeader, lookLine, lookPills, lookPlot, lookTip } from "./look";
import { sideScrollStyles } from "./side-scroll";

export const styles = [
    lookHeader,
    lookPills,
    lookPlot,
    lookTip,
    lookLine,
    lookDialog,
    sideScrollStyles,
    css`
        :host {
            display: block;
            --euribor-rate: var(--euribor-card-rate, var(--primary-color));
            --euribor-ecb: var(--euribor-card-ecb, var(--secondary-text-color));
        }

        ha-card {
            /* ha-card's own transition covers every property, so a change in the card's height would slide. */
            transition: none;
            box-sizing: border-box;
            overflow: hidden;
            container: euribor / inline-size;
        }

        /* The parts' heights and gaps are what size.ts adds up. */
        .card {
            --pad: 16px;
            position: relative;
            box-sizing: border-box;
            height: 100%;
            padding: var(--pad);
            display: flex;
            flex-direction: column;
        }

        /* A container query measures the card inside its border, so this is a card under 400 px. */
        @container euribor (max-width: 397px) {
            .card {
                --pad: 12px;
            }
        }

        .card > * {
            flex: none;
            min-width: 0;
        }

        .cut {
            display: block;
            min-width: 0;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
        }

        /* Centred on the digits, whose middle is 0.36em above the baseline. */
        .arrow {
            width: 0.8em;
            height: 0.8em;
            margin: 0 0.2em;
            vertical-align: -0.04em;
            fill: currentColor;
        }

        button {
            font: inherit;
            color: inherit;
            background: none;
            border: 0;
            padding: 0;
            margin: 0;
            cursor: pointer;
        }

        [role="button"] {
            cursor: pointer;
            -webkit-touch-callout: none;
            user-select: none;
        }

        button:focus-visible,
        [role="button"]:focus-visible,
        .plot:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: 1px;
        }

        /* ---- The header ---- */

        .reading {
            position: relative;
            flex: none;
            font-size: 24px;
            line-height: 30px;
            border-radius: 8px;
        }
        .reading.old {
            color: var(--secondary-text-color);
        }

        .look-sub {
            height: 16px;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
        }
        .look-sub.warn {
            color: var(--warning-color, #ffa600);
        }

        .close {
            flex: none;
            display: grid;
            place-items: center;
            width: 40px;
            height: 40px;
            margin: -4px -8px -4px 0;
            border-radius: 50%;
            color: var(--secondary-text-color);
            --mdc-icon-size: 20px;
            line-height: 0;
        }

        /* ---- The loans ---- */

        .up {
            color: var(--error-color, #db4437);
        }
        .down {
            color: var(--success-color, #43a047);
        }
        .wait {
            color: var(--warning-color, #ffa600);
        }

        .dot {
            display: inline-block;
            width: 8px;
            height: 8px;
            margin-inline-end: 6px;
            border-radius: 50%;
        }

        .tiles {
            display: grid;
            gap: 8px;
            height: 94px;
            margin-top: 12px;
        }
        .tile {
            box-sizing: border-box;
            min-width: 0;
            padding: 8px 10px;
            border-radius: 12px;
            background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
            font-size: 12px;
            line-height: 16px;
            color: var(--secondary-text-color);
        }
        .tile-value {
            font-size: 24px;
            line-height: 30px;
            color: var(--primary-text-color);
        }
        .tile b,
        .loan b {
            font-weight: 500;
        }

        .loans {
            margin-top: 6px;
        }
        .loan {
            position: relative;
            box-sizing: border-box;
            height: 44px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
        }
        .loan + .loan {
            border-top: 1px solid var(--divider-color);
        }
        /* The lit area, 4 px past the row's texts and 2 px off the rules. */
        .loan::after {
            content: "";
            position: absolute;
            inset: 2px -4px;
            border-radius: 8px;
            pointer-events: none;
        }
        .loan:focus-visible {
            outline: none;
        }
        .loan:focus-visible::after {
            outline: 2px solid var(--primary-color);
        }
        .loan > span {
            min-width: 0;
        }
        .loan > span:last-child {
            flex: none;
            text-align: end;
        }
        .loan-main {
            font-size: 14px;
            line-height: 18px;
        }
        .loan-more {
            font-size: 12px;
            line-height: 16px;
            color: var(--secondary-text-color);
        }
        .loan > span:first-child .loan-more {
            padding-inline-start: 14px;
        }

        /* ---- The chart ---- */

        .ranges {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            height: 26px;
            margin-top: 12px;
        }
        /* The pills' focus rings need 3 px round them, which the scrolling row would cut off. */
        .look-pills {
            min-width: 0;
            margin: -3px;
            padding: 3px;
            flex-wrap: nowrap;
        }
        .change {
            flex: none;
            font-size: 12px;
            line-height: 16px;
            color: var(--secondary-text-color);
        }
        /* A card under 430 px has no room beside the pills. */
        @container euribor (max-width: 427px) {
            .change {
                display: none;
            }
        }

        .card > .chart {
            position: relative;
            flex: 1 1 0;
            min-height: 0;
            display: flex;
            flex-direction: column;
            margin-top: 10px;
        }
        .plot {
            flex: 1 1 0;
            min-height: 0;
            cursor: crosshair;
            /* A finger drawn sideways moves along the chart, up and down it still scrolls the page. */
            touch-action: pan-y;
        }
        .plot svg {
            position: absolute;
            inset: 0;
            display: block;
        }
        .plot .number {
            left: 3px;
            font-variant-numeric: tabular-nums;
        }
        .plot .look-legend {
            top: 3px;
            right: 3px;
            box-sizing: border-box;
            max-width: calc(100% - 6px);
            gap: 10px;
            overflow: hidden;
        }
        .look-legend > span {
            display: flex;
            align-items: center;
            gap: 4px;
        }
        .look-legend i {
            width: 10px;
            height: 3px;
            border-radius: 2px;
        }
        /* A dash in each loan's colour, shorter when there are more than two. */
        .look-legend .many i {
            width: 6px;
        }
        /* Dashed like the ECB's line, 4 on and 3 off, ending on a dash. */
        .look-legend .ecb-key {
            width: 11px;
            height: 2px;
            border-radius: 0;
            background: repeating-linear-gradient(to right, var(--euribor-ecb) 0 4px, transparent 4px 7px);
        }

        .axis {
            flex: none;
            position: relative;
            height: 18px;
            overflow: hidden;
            font-size: 10.5px;
            line-height: 18px;
            color: var(--secondary-text-color);
        }
        .axis span {
            position: absolute;
            transform: translateX(-50%);
            white-space: nowrap;
        }

        .grid {
            stroke: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
        }
        .rate {
            fill: none;
            stroke: var(--euribor-rate);
            stroke-width: 1.8;
            stroke-linejoin: round;
        }
        .ecb-step {
            fill: none;
            stroke: var(--euribor-ecb);
            stroke-width: 1.5;
            stroke-dasharray: 4 3;
        }
        .ecb,
        .ecb-label {
            fill: var(--euribor-ecb);
        }
        .ecb-mark {
            stroke: var(--euribor-ecb);
            opacity: 0.35;
        }
        .ecb-label {
            font-size: 10.5px;
        }
        .lock {
            stroke-width: 3;
            stroke-linecap: round;
            opacity: 0.8;
        }
        .marker {
            fill: var(--card-background-color, #fff);
            stroke-width: 2;
        }
        .hover {
            stroke: var(--secondary-text-color);
            opacity: 0.6;
        }
        .hover-dot {
            fill: var(--euribor-rate);
        }

        .look-tip b {
            font-weight: 600;
        }
        .look-tip > span {
            display: flex;
            justify-content: space-between;
            gap: 12px;
        }

        .message {
            position: absolute;
            inset: 0;
            display: grid;
            place-content: center;
            padding: var(--pad);
            text-align: center;
            font-size: 13px;
            line-height: 18px;
            color: var(--secondary-text-color);
        }

        /* ---- The line and the whole card over it ---- */

        .look-line:focus-visible {
            outline-offset: -2px;
            border-radius: var(--ha-card-border-radius, 12px);
        }
        .line-rate {
            flex: none;
            font-size: 16px;
            line-height: 24px;
        }
        .line-rate.old {
            color: var(--secondary-text-color);
        }

        /* As wide as the card and as high as the window lets it be. */
        .look-dialog {
            padding: 0;
            max-width: none;
            max-height: calc(100dvh - 16px);
            overflow: auto;
        }
        .look-dialog > * {
            flex: none;
            width: 100%;
        }
        /* The dialog is its card's frame. Set on the card, as the dialog's own background reads the same variable. */
        :host([in-dialog]) ha-card {
            --ha-card-border-width: 0;
            --ha-card-box-shadow: none;
            --ha-card-background: transparent;
        }

        @media (hover: hover) {
            .close:hover {
                color: var(--primary-text-color);
                background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            }
            .tile[role="button"]:hover,
            .loan[role="button"]:hover::after,
            .look-line:hover {
                background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            }
            .reading[role="button"]:hover {
                background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                box-shadow: 0 0 0 4px color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            }
        }
    `,
];
