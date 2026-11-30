import { parseStoryRef } from "./parseStoryRef";

type ReplyTarget = NonNullable<ReturnType<typeof parseStoryRef>> & {
	criterion: number;
};

export function parseReplyTarget(
	storyRef: string,
	criterionArg: string,
): ReplyTarget | string {
	const story = parseStoryRef(storyRef);
	if (!story) return `give the story as owner/repo#number, not "${storyRef}"`;
	const criterion = Number(criterionArg);
	if (!Number.isInteger(criterion) || criterion <= 0)
		return `give the criterion as its number in the pane, not "${criterionArg}"`;
	return { ...story, criterion };
}
