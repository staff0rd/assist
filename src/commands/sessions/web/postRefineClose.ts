import type { IncomingMessage, ServerResponse } from "node:http";
import { respondJson } from "../../../shared/web";
import { closeRefinedStory } from "../../github/issue/refine/closeRefinedStory";
import { refineCloseRequestSchema } from "../../github/issue/refine/refineStoriesSchema";
import { respondRefineRequest } from "./respondRefineRequest";

export async function postRefineClose(
	req: IncomingMessage,
	res: ServerResponse,
): Promise<void> {
	await respondRefineRequest(
		req,
		res,
		refineCloseRequestSchema,
		(request) => {
			closeRefinedStory(request);
			console.log(
				`github-issue-refine: closed ${request.repo}#${request.number} as not planned`,
			);
			respondJson(res, 200, { status: "closed" });
		},
		"Give the story to close as repo and number",
	);
}
