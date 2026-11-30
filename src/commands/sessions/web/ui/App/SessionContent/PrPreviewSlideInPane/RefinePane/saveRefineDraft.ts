import type { RefineStoryDraft } from "./RefineStoryDraft";

export function saveRefineDraft(story: RefineStoryDraft): void {
	const {
		title,
		narrative,
		criteria,
		verdicts,
		threads,
		flags,
		fixes,
		appliedUpdates,
	} = story;
	if (!story.storageKey) return;
	try {
		localStorage.setItem(
			story.storageKey,
			JSON.stringify({
				title,
				narrative,
				criteria,
				verdicts,
				threads,
				flags,
				fixes,
				appliedUpdates,
				removal: story.removal,
			}),
		);
	} catch {
		// Storage can be unavailable (private window); the pane still works without it.
	}
}
