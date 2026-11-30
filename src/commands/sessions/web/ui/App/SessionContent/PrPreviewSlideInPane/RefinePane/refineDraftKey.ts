import { textHash } from "./textHash";
import type { RefinePreviewStory } from "../../../../../../../github/issue/refine/RefinePreview";

export function refineDraftKey(story: RefinePreviewStory): string {
	const { openedBody, title, narrative, criteria, flags } = story;
	const inputs = JSON.stringify([
		openedBody,
		title,
		narrative,
		criteria,
		...(flags ? [flags] : []),
	]);
	return `assist:refine:${story.repo}#${story.number}:${textHash(inputs)}`;
}
