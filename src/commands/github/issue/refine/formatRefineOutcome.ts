import { refineStoryRef } from "./refineStoryRef";
import type { RefineOutcomeStory } from "./RefinePreview";

const STATE_LABEL = {
	new: "new, not created",
	created: "created",
	"to-close": "marked to close, still open",
	closed: "closed as not planned",
} as const;

function needsWork(story: RefineOutcomeStory): number[] {
	return story.verdicts.flatMap((v, i) => (v === "work" ? [i + 1] : []));
}

function isReported(story: RefineOutcomeStory): boolean {
	return story.pushed || !!story.state || needsWork(story).length > 0;
}

function storyLine(story: RefineOutcomeStory): string {
	const work = needsWork(story);
	const parts = [
		story.state ? STATE_LABEL[story.state] : undefined,
		story.pushed ? "pushed" : undefined,
		work.length > 0 ? `needs work ${work.join(", ")}` : undefined,
	].filter(Boolean);
	return `- ${refineStoryRef(story)}: ${parts.join("; ")}`;
}

function parseOutcome(body: string | undefined): RefineOutcomeStory[] | null {
	if (!body) return null;
	try {
		const parsed = JSON.parse(body) as unknown;
		return Array.isArray(parsed) ? (parsed as RefineOutcomeStory[]) : null;
	} catch {
		return null;
	}
}

export function formatRefineOutcome(body: string | undefined): string {
	const stories = parseOutcome(body);
	if (!stories) return "The refine pane was closed.";
	const reported = stories.filter(isReported);
	if (reported.length === 0)
		return "The refine pane was closed with Done; no story was changed or needs work.";
	return [
		"The refine pane was closed with Done. Changed or needs work:",
		...reported.map(storyLine),
	].join("\n");
}
