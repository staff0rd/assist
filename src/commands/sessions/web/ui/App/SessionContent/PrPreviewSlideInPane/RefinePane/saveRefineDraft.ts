import type { RefineStoryDraft } from "./RefineStoryDraft";

export function saveRefineDraft(story: RefineStoryDraft): void {
	const { title, narrative, criteria, verdicts } = story;
	try {
		localStorage.setItem(
			story.storageKey,
			JSON.stringify({ title, narrative, criteria, verdicts }),
		);
	} catch {
		// Storage can be unavailable (private window); the pane still works without it.
	}
}
