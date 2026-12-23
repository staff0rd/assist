import type { NewSessionSettings } from "./newSessionSettingsSchema";
import type { PreviewAttachment } from "./PreviewAttachment";
import type { PrPreviewComment } from "./SessionInfoBase";

export type PreviewSelection = {
	topLeft: string;
	bottomRight: string;
};

export type PreviewChecklistItem = {
	id: string;
	ticked: boolean;
	comment?: string;
	slice?: number;
};

export type PreviewReviewEvent = "APPROVE" | "COMMENT" | "REQUEST_CHANGES";

export type PreviewReviewSide = "LEFT" | "RIGHT";

export type PreviewReviewComment = {
	path: string;
	startLine: number;
	endLine: number;
	quote: string;
	note: string;
	startSide?: PreviewReviewSide;
	side?: PreviewReviewSide;
	headSha?: string;
};

export type PreviewStartTarget = {
	node: string;
	cwd: string;
};

export type PreviewDecisionFields = {
	reason?: string;
	comments?: PrPreviewComment[];
	screenshots?: PreviewAttachment[];
	body?: string;
	reviewAfter?: boolean;
	announceAfter?: boolean;
	draft?: boolean;
	autoMerge?: boolean;
	alsoToChannel?: boolean;
	autostart?: boolean;
	startOn?: PreviewStartTarget;
	/** Set either way, it overrides the repo's `sessions.yolo` config for the started run. */
	startYolo?: boolean;
	newSession?: NewSessionSettings;
	selection?: PreviewSelection;
	checklist?: PreviewChecklistItem[];
	reviewEvent?: PreviewReviewEvent;
	reviewComments?: PreviewReviewComment[];
	dismissed?: boolean;
	restart?: boolean;
	answers?: Record<string, string>;
	yolo?: boolean;
	autopilot?: boolean;
};

export type PreviewDecision = PreviewDecisionFields & {
	decision: "approve" | "reject";
};
