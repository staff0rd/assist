import type { RefineStoryDraft } from "./RefineStoryDraft";

export type SavedRefineDraft = Pick<
	RefineStoryDraft,
	| "title"
	| "narrative"
	| "criteria"
	| "verdicts"
	| "threads"
	| "flags"
	| "fixes"
	| "appliedUpdates"
	| "removal"
>;
