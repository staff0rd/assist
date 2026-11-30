import type { RefinePreviewStory } from "../../../../../../../github/issue/refine/RefinePreview";

function hash(text: string): string {
	let h = 5381;
	for (let i = 0; i < text.length; i += 1)
		h = (Math.imul(h, 33) ^ text.charCodeAt(i)) >>> 0;
	return h.toString(36);
}

export function refineDraftKey(story: RefinePreviewStory): string {
	const { openedBody, title, narrative, criteria, flags } = story;
	const inputs = JSON.stringify([
		openedBody,
		title,
		narrative,
		criteria,
		...(flags ? [flags] : []),
	]);
	return `assist:refine:${story.repo}#${story.number}:${hash(inputs)}`;
}
