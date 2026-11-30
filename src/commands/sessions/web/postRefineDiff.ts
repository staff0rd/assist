import type { IncomingMessage, ServerResponse } from "node:http";
import { respondJson } from "../../../shared/web";
import { diffRefinedStory } from "../../github/issue/refine/diffRefinedStory";
import { refineStoryRequestSchema } from "../../github/issue/refine/refineStoriesSchema";
import { respondRefineRequest } from "./respondRefineRequest";

export async function postRefineDiff(
	req: IncomingMessage,
	res: ServerResponse,
): Promise<void> {
	await respondRefineRequest(req, res, refineStoryRequestSchema, (request) =>
		respondJson(res, 200, diffRefinedStory(request)),
	);
}
