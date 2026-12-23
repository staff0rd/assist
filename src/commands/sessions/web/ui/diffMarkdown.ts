import type { MarkdownSegment } from "../../../backlog/web/ui/components/splitMarkdownSegments";
import { diffChildren } from "./diffMarkdown/diffChildren";
import { markdownRoot } from "./diffMarkdown/markdownRoot";
import { rootSegments } from "./diffMarkdown/rootSegments";
import { setChangeIndents } from "./diffMarkdown/setChangeIndents";

type MarkdownDiff = { segments: MarkdownSegment[]; count: number };

/** Renders `current` with what changed since `previous` marked in place.
 * Dropping every `removedMarkSelector` match leaves exactly `current`. */
export function diffMarkdown(previous: string, current: string): MarkdownDiff {
	const root = markdownRoot(current);
	diffChildren(markdownRoot(previous), root);
	setChangeIndents(root);
	return {
		segments: rootSegments(root),
		count: root.querySelectorAll("[data-change]").length,
	};
}
