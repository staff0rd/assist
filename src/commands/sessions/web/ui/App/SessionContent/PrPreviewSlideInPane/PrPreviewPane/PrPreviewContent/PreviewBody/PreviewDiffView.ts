import type { MarkdownSegment } from "../../../../../../../../../backlog/web/ui/components/splitMarkdownSegments";

export type PreviewDiffView = {
	segments: MarkdownSegment[];
	view: "changes" | "result";
};
