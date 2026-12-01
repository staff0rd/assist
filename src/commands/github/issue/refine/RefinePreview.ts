import type { RefineStories, RefineStory } from "./refineStoriesSchema";

export type RefinePreviewStory = RefineStory & {
	matchesGitHub: boolean;
	openedBody: string;
};

export type RefinePreview = Pick<RefineStories, "epic"> & {
	stories: RefinePreviewStory[];
};

export type RefineVerdict = "ok" | "work";

export type RefineOutcomeStory = Pick<RefineStory, "number" | "repo"> & {
	title?: string;
	state?: "new" | "created" | "to-close" | "closed";
	pushed: boolean;
	verdicts: (RefineVerdict | null)[];
};

export type RefineStoryDiff =
	| { status: "changed"; diff: string }
	| { status: "ready"; diff: string; title?: { from: string; to: string } };

export type RefinePushResult =
	| { status: "changed"; diff: string }
	| { status: "pushed"; body: string };

export type RefineCreateResult =
	| { status: "ready"; diff: string; title: { from: string; to: string } }
	| { status: "created"; number: number; body: string };
