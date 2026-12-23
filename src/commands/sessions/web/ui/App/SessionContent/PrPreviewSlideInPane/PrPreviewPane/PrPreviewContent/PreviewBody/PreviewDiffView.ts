import type { MarkdownSegment } from "../../../../../../../../../backlog/web/ui/components/splitMarkdownSegments";

export type PreviewDiffView = {
	segments: MarkdownSegment[];
	trailing: MarkdownSegment[];
	view: "changes" | "result";
};
