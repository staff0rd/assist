import type { RefineOutcomeStory, RefineVerdict } from "./RefinePreview";

const VERDICT_LABEL: Record<RefineVerdict, string> = {
	ok: "to standard",
	work: "needs work",
};

function storyLine(story: RefineOutcomeStory): string {
	const verdicts = story.verdicts
		.map((v, i) => `${i + 1} ${v ? VERDICT_LABEL[v] : "no verdict"}`)
		.join(", ");
	const state = story.pushed ? "pushed" : "not pushed";
	return `- ${story.repo}#${story.number}: ${state}; criteria ${verdicts}`;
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
