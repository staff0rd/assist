import Box from "@mui/material/Box";
import {
	type ReactNode,
	type RefObject,
	useLayoutEffect,
	useMemo,
} from "react";
import { MarkdownSegments } from "../../../../../../../../../backlog/web/ui/components/MarkdownSegments";
import { splitMarkdownSegments } from "../../../../../../../../../backlog/web/ui/components/splitMarkdownSegments";
import type { PreviewDiffView } from "./PreviewDiffView";
import {
	applyHighlights,
	clearHighlights,
} from "./MarkdownSections/applyHighlights";

type ColoredOffsets = { start: number; end: number; color: string };

export function MarkdownSections({
	content,
	diff,
	control,
	trailing,
	ranges,
	contentRef,
}: {
	content: string;
	diff?: PreviewDiffView | undefined;
	control: ReactNode;
	trailing: string | undefined;
	ranges: ColoredOffsets[];
	contentRef: RefObject<HTMLDivElement | null>;
}) {
	const segments = useMemo(
		() => diff?.segments ?? splitMarkdownSegments(content),
		[diff?.segments, content],
	);
	const trailingSegments = useMemo(
		() => diff?.trailing ?? splitMarkdownSegments(trailing ?? ""),
		[diff?.trailing, trailing],
	);

	useLayoutEffect(() => {
		const root = contentRef.current;
		if (!root) return;
		clearHighlights(root);
		applyHighlights(root, ranges);
	}, [segments, trailingSegments, ranges, contentRef]);

	return (
		<Box ref={contentRef} data-diff-view={diff?.view}>
			<MarkdownSegments segments={segments} skipDiagramText />
			{control}
			{control ? (
				<MarkdownSegments segments={trailingSegments} skipDiagramText />
			) : null}
		</Box>
	);
}
