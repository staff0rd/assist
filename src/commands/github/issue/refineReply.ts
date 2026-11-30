import { parseStoryRef } from "./refine/parseStoryRef";
import { requestRefineUpdate } from "./refine/requestRefineUpdate";

type RefineReplyOptions = { revise?: string; reply?: string };

function fail(message: string): void {
	console.error(`Error: ${message}`);
	process.exitCode = 1;
}

export async function refineReply(
	storyRef: string,
	criterionArg: string,
	options: RefineReplyOptions,
): Promise<void> {
	const sessionId = process.env.ASSIST_SESSION_ID;
	if (!sessionId)
		return fail(
			"refine-reply only runs in the assist session that opened the refine pane",
		);
	const story = parseStoryRef(storyRef);
	if (!story)
		return fail(`give the story as owner/repo#number, not "${storyRef}"`);
	const criterion = Number(criterionArg);
	if (!Number.isInteger(criterion) || criterion <= 0)
		return fail(
			`give the criterion as its number in the pane, not "${criterionArg}"`,
		);
	const revised = options.revise?.trim();
	const reply = options.reply?.trim();
	if (!revised && !reply) return fail("give --revise, --reply or both");
	try {
		const result = await requestRefineUpdate(sessionId, {
			...story,
			criterion,
			...(revised ? { revised } : {}),
			...(reply ? { reply } : {}),
		});
		if (result.ok) console.log(result.message);
		else fail(result.message);
	} catch (error) {
		fail(error instanceof Error ? error.message : String(error));
	}
}
