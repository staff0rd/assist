import type { RefineStoryDraft } from "./RefineStoryDraft";

export function withoutFix(
	story: RefineStoryDraft,
	applied: number,
): RefineStoryDraft {
	const fix = story.fixes[applied];
	if (!fix) return story;
	const criteria = [...story.criteria];
	let at = -1;
	for (const text of fix.texts) {
		const i = criteria.findIndex((c) => c.text.trim() === text);
		if (i === -1) continue;
		if (at === -1) at = i;
		criteria.splice(i, 1);
	}
	criteria.splice(at === -1 ? Math.min(fix.at, criteria.length) : at, 0, {
		text: fix.original,
		depth: 0,
	});
	return {
		...story,
		criteria,
		fixes: story.fixes.filter((_, i) => i !== applied),
	};
}
