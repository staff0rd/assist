import { type RefObject, useLayoutEffect, useMemo, useState } from "react";
import { diffMarkdown } from "../../../../../diffMarkdown";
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
	previous: string | undefined,
	content: string,
	contentRef: RefObject<HTMLElement | null>,
): PreviewDiff | undefined {
	const [view, setView] = useState<PreviewDiffView["view"]>("changes");
	const [chosen, setChosen] = useState<number>();
	const diff = useMemo(
		() =>
			previous === undefined ? undefined : diffMarkdown(previous, content),
		[previous, content],
	);
	const count = diff?.count ?? 0;
	const current = chosen !== undefined && chosen < count ? chosen : undefined;

	useLayoutEffect(() => {
		changesIn(contentRef.current).forEach((change, i) =>
			change.toggleAttribute("data-change-current", i === current),
		);
	}, [contentRef, current, diff]);

	if (!diff) return undefined;
	const step = (by: 1 | -1) => {
		if (count === 0) return;
		const from = current ?? (by === 1 ? -1 : count);
		const next = (from + by + count) % count;
		setChosen(next);
		revealChange(changesIn(contentRef.current)[next]);
	};
	return { ...diff, view, setView, current, step };
}
