import { refineStoryRef } from "./refineStoryRef";
import type { RefineOutcomeStory, RefineVerdict } from "./RefinePreview";

const VERDICT_LABEL: Record<RefineVerdict, string> = {
	ok: "good",
	work: "needs work",
};

const STATE_LABEL = {
	new: "new, not created",
	created: "created",
	"to-close": "marked to close, still open",
	closed: "closed as not planned",
} as const;

function storyLine(story: RefineOutcomeStory): string {
	const verdicts = story.verdicts
		.map((v, i) => `${i + 1} ${v ? VERDICT_LABEL[v] : "no verdict"}`)
		.join(", ");
	const ref = refineStoryRef(story);
	const state = story.state ? `${STATE_LABEL[story.state]}, ` : "";
	const pushed = story.pushed ? "pushed" : "not pushed";
	return `- ${ref}: ${state}${pushed}; criteria ${verdicts}`;
}

function parseOutcome(body: string | undefined): RefineOutcomeStory[] {
	if (!body) return [];
	try {
		const parsed = JSON.parse(body) as unknown;
		return Array.isArray(parsed) ? (parsed as RefineOutcomeStory[]) : [];
	} catch {
		return [];
	}
}

export function formatRefineOutcome(body: string | undefined): string {
	const stories = parseOutcome(body);
	if (stories.length === 0)
		return "The refine pane was closed without a summary of the stories.";
	return [
		"The refine pane was closed. Stories:",
		...stories.map(storyLine),
	].join("\n");
}
