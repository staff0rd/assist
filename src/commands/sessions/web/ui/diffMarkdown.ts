import type { MarkdownSegment } from "../../../backlog/web/ui/components/splitMarkdownSegments";
import { diffChildren } from "./diffMarkdown/diffChildren";
import type { MarkdownParts } from "./diffMarkdown/MarkdownParts";
import { partsRoot } from "./diffMarkdown/partsRoot";
import { rootSegments } from "./diffMarkdown/rootSegments";
import { setChangeIndents } from "./diffMarkdown/setChangeIndents";
import { splitAtDivider } from "./diffMarkdown/splitAtDivider";

type MarkdownDiff = {
	segments: MarkdownSegment[];
	trailing: MarkdownSegment[];
	count: number;
	/** How many of the changes are in `trailing`. */
	trailingCount: number;
};

/** Renders `current` with what changed since `previous` marked in place.
 * Dropping every `removedMarkSelector` match leaves exactly `current`. */
export function diffMarkdown(
	previous: MarkdownParts,
	current: MarkdownParts,
): MarkdownDiff {
	const root = partsRoot(current);
	diffChildren(partsRoot(previous), root);
	const halves = splitAtDivider(root);
	const [contentCount, trailingCount] = halves.map((half) => {
		setChangeIndents(half);
		return half.querySelectorAll("[data-change]").length;
	});
	const [segments, trailing] = halves.map(rootSegments);
	return {
		segments,
		trailing,
		count: contentCount + trailingCount,
		trailingCount,
	};
}
