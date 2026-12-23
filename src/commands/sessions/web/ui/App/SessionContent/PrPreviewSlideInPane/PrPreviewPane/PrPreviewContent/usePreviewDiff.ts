import { type RefObject, useLayoutEffect, useMemo, useState } from "react";
import { diffMarkdown } from "../../../../../diffMarkdown";
import type { MarkdownParts } from "../../../../../diffMarkdown/MarkdownParts";
import type { PreviewDiffView } from "./PreviewBody/PreviewDiffView";
import { revealChange } from "./usePreviewDiff/revealChange";

export type PreviewDiff = PreviewDiffView & {
	count: number;
	current: number | undefined;
	step: (by: 1 | -1) => void;
	setView: (view: PreviewDiffView["view"]) => void;
};

const changesIn = (content: HTMLElement | null) =>
	Array.from(content?.querySelectorAll<HTMLElement>("[data-change]") ?? []);

export function usePreviewDiff(
	previous: MarkdownParts | undefined,
	current: MarkdownParts,
	contentRef: RefObject<HTMLElement | null>,
): PreviewDiff | undefined {
	const { content, trailing } = current;
	const [view, setView] = useState<PreviewDiffView["view"]>("changes");
	const [chosen, setChosen] = useState<number>();
	const diff = useMemo(
		() => previous && diffMarkdown(previous, { content, trailing }),
		[previous, content, trailing],
	);
	const count = diff?.count ?? 0;
	const shown = chosen !== undefined && chosen < count ? chosen : undefined;

	useLayoutEffect(() => {
		changesIn(contentRef.current).forEach((change, i) =>
			change.toggleAttribute("data-change-current", i === shown),
		);
	}, [contentRef, shown, diff]);

	if (!diff) return undefined;
	const step = (by: 1 | -1) => {
		if (count === 0) return;
		const from = shown ?? (by === 1 ? -1 : count);
		const next = (from + by + count) % count;
		setChosen(next);
		revealChange(changesIn(contentRef.current)[next]);
	};
	return { ...diff, view, setView, current: shown, step };
}
