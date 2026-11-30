import type { IncomingMessage, ServerResponse } from "node:http";
import { respondJson } from "../../../shared/web";
import { pushRefinedStory } from "../../github/issue/refine/pushRefinedStory";
import { refineStoryRequestSchema } from "../../github/issue/refine/refineStoriesSchema";
import { respondRefineRequest } from "./respondRefineRequest";

export async function postRefinePush(
	req: IncomingMessage,
	res: ServerResponse,
): Promise<void> {
	await respondRefineRequest(req, res, refineStoryRequestSchema, (request) => {
		const result = pushRefinedStory(request);
		if (result.status === "pushed")
			console.log(
				`github-issue-refine: pushed ${request.story.repo}#${request.story.number}`,
			);
		respondJson(res, result.status === "changed" ? 409 : 200, result);
	});
}
