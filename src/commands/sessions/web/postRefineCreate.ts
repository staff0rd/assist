import type { IncomingMessage, ServerResponse } from "node:http";
import { respondJson } from "../../../shared/web";
import { createRefinedStory } from "../../github/issue/refine/createRefinedStory";
import { refineNewStoryRequestSchema } from "../../github/issue/refine/refineStoriesSchema";
import { respondRefineRequest } from "./respondRefineRequest";

export async function postRefineCreate(
	req: IncomingMessage,
	res: ServerResponse,
): Promise<void> {
	await respondRefineRequest(
		req,
		res,
		refineNewStoryRequestSchema,
		(request) => {
			const result = createRefinedStory(request);
			if (result.status === "created")
				console.log(
					`github-issue-refine: created ${request.story.repo}#${result.number}`,
				);
			respondJson(res, 200, result);
		},
	);
}
