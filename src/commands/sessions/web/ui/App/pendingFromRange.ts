import type { PendingComment } from "./PendingComment";
import { commentLocation } from "./commentLocation";
import { rangeToOffsets } from "./rangeToOffsets";

export function pendingFromRange(
	content: HTMLElement,
	range: Range,
): PendingComment | null {
	const quote = range.toString().trim();
	const { start, end } = rangeToOffsets(content, range);
	if (!quote || start === end) return null;
	const rect = range.getBoundingClientRect();
	const on = commentLocation(content, range.startContainer);
	return { quote, top: rect.bottom, left: rect.left, start, end, on };
}
