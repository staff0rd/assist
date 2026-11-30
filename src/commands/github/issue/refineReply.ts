import { readJsonPayload } from "../../backlog/readJsonPayload";
import { parseReplyTarget } from "./refine/parseReplyTarget";
import { refineFlagSchema } from "./refine/refineFlagSchema";
import { requestRefineUpdate } from "./refine/requestRefineUpdate";

type RefineReplyOptions = {
	revise?: string;
	reply?: string;
	flagJson?: string;
};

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
	const target = parseReplyTarget(storyRef, criterionArg);
	if (typeof target === "string") return fail(target);
	const revised = options.revise?.trim();
	const reply = options.reply?.trim();
	if (!revised && !reply && !options.flagJson)
		return fail("give --revise, --reply, --flag-json or a mix");
	const flag = options.flagJson
		? await readJsonPayload(options.flagJson, refineFlagSchema, "flag")
		: undefined;
	try {
		const result = await requestRefineUpdate(sessionId, {
			...target,
			...(revised ? { revised } : {}),
			...(reply ? { reply } : {}),
			...(flag ? { flag } : {}),
		});
		if (result.ok) console.log(result.message);
		else fail(result.message);
	} catch (error) {
		fail(error instanceof Error ? error.message : String(error));
	}
}
