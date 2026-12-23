import { type RefObject, useMemo, useState } from "react";
import { diffMarkdown } from "../../../../../diffMarkdown";
import type { MarkdownParts } from "../../../../../diffMarkdown/MarkdownParts";
import type { PreviewDiffView } from "./PreviewBody/PreviewDiffView";
import type { useCriteriaDiff } from "./useCriteriaDiff";
import { useChangeSteps } from "./usePreviewDiff/useChangeSteps";

export type PreviewDiff = PreviewDiffView & {
	count: number;
	current: number | undefined;
	step: (by: 1 | -1) => void;
	setView: (view: PreviewDiffView["view"]) => void;
};

export function usePreviewDiff(
	previous: MarkdownParts | undefined,
	{ content, trailing }: MarkdownParts,
	contentRef: RefObject<HTMLElement | null>,
	criteria: ReturnType<typeof useCriteriaDiff>,
): PreviewDiff | undefined {
	const [view, setView] = useState<PreviewDiffView["view"]>("changes");
	const diff = useMemo(
		() => previous && diffMarkdown(previous, { content, trailing }),
		[previous, content, trailing],
	);
	const steps = useChangeSteps(contentRef, diff, criteria);
	return diff && { ...diff, ...steps, view, setView };
}
