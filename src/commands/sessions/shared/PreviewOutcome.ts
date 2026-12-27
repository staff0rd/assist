import type { PreviewDecision } from "./PreviewDecision";

export type PreviewOutcome =
	| PreviewDecision
	| "superseded"
	| { pendingPreview: string };
