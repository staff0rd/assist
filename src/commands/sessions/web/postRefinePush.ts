import type { IncomingMessage, ServerResponse } from "node:http";
import { respondJson } from "../../../shared/web";
import { pushRefinedStory } from "../../github/issue/refine/pushRefinedStory";
import { refineStorySchema } from "../../github/issue/refine/refineStoriesSchema";
import { parseJsonBody } from "./parseJsonBody";

export async function postRefinePush(
	req: IncomingMessage,
	res: ServerResponse,
): Promise<void> {
	const story = await parseJsonBody(req, refineStorySchema);
	if (!story) {
		respondJson(res, 400, {
			error: "Fill in the title, narrative and every criterion before pushing",
		});
		return;
	}
	try {
		pushRefinedStory(story);
		console.log(`github-issue-refine: pushed ${story.repo}#${story.number}`);
		respondJson(res, 200, { ok: true });
	} catch (error) {
		respondJson(res, 502, { error: (error as Error).message });
	}
}
