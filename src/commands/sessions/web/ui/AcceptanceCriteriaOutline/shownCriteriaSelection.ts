import { rangeQuote } from "../App/pendingFromRange/rangeQuote";
import { clipRange } from "./clipRange";
import type { CriterionSelection } from "./CriterionComment";
import { selectedRangeIn } from "./selectedRangeIn";

const shownSelector = "[data-shown-criterion]";

/** What is selected in the criteria shown as text rather than in fields. A drag
 * across rows clicks their common ancestor, so a click that does not hold the
 * whole selection is on something else and leaves an old selection alone. */
export function shownCriteriaSelection(
	outline: HTMLElement,
	target: Element,
	clientX: number,
): CriterionSelection | null {
	const range = selectedRangeIn(target.closest(shownSelector) ?? target);
	if (!range) return null;
	const parts = [...outline.querySelectorAll<HTMLElement>(shownSelector)]
		.map((shown) => ({
			shown,
			number: shown.dataset.shownCriterion ?? "",
			quote: rangeQuote(clipRange(range, shown)).quote,
		}))
		.filter(({ quote }) => quote !== "");
	const last = parts.at(-1);
	if (!last) return null;
	const rect = last.shown.getBoundingClientRect();
	return {
		quote: parts.map(({ quote }) => quote).join("\n"),
		numbers: parts.map(({ number }) => number),
		top: rect.bottom,
		left: Math.min(Math.max(clientX, rect.left), rect.right),
		clear: () => document.getSelection()?.removeAllRanges(),
	};
}
