import type { RefineStories, RefineStory } from "./refineStoriesSchema";

export type RefinePreviewStory = RefineStory & { pushed: boolean };

export type RefinePreview = Pick<RefineStories, "epic"> & {
	stories: RefinePreviewStory[];
};

export type RefineVerdict = "ok" | "work";

export type RefineOutcomeStory = Pick<RefineStory, "number" | "repo"> & {
	pushed: boolean;
	verdicts: (RefineVerdict | null)[];
};
