import type { RefineStoryStatus } from "./refineStoryStatus";

export const refineStatusLabel: Record<RefineStoryStatus, string> = {
	review: "To review",
	partial: "In review",
	work: "Needs work",
	ok: "Ready to push",
	pushed: "Pushed",
};
