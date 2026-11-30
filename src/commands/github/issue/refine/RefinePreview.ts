import type { RefineStories, RefineStory } from "./refineStoriesSchema";

export type RefinePreviewStory = RefineStory & {
	pushed: boolean;
	openedBody: string;
};

export type RefinePreview = Pick<RefineStories, "epic"> & {
	stories: RefinePreviewStory[];
};

export type RefineVerdict = "ok" | "work";

export type RefineOutcomeStory = Pick<RefineStory, "number" | "repo"> & {
	pushed: boolean;
	verdicts: (RefineVerdict | null)[];
};

export type RefineStoryDiff =
	| { status: "changed"; diff: string }
	| { status: "ready"; diff: string; title?: { from: string; to: string } };

export type RefinePushResult =
	| { status: "changed"; diff: string }
	| { status: "pushed"; body: string };
