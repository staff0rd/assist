import { criterionTexts } from "./criterionTexts";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { hasUnpushedChanges } from "./hasUnpushedChanges";

export type RefineStoryStatus = "review" | "partial" | "work" | "ok" | "pushed";

export function refineStoryStatus(story: RefineStoryDraft): RefineStoryStatus {
	const verdicts = criterionTexts(story).map((text) => story.verdicts[text]);
	if (verdicts.includes("work")) return "work";
	if (story.pushedHere && !hasUnpushedChanges(story)) return "pushed";
	if (verdicts.length > 0 && verdicts.every((v) => v === "ok")) return "ok";
	if (verdicts.includes("ok")) return "partial";
	return "review";
}
