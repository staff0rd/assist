import type { IncomingMessage, ServerResponse } from "node:http";
import { respondJson } from "../../../shared/web";
import { refineOrderRequestSchema } from "../../github/issue/refine/refineStoriesSchema";
import { saveEpicOrder } from "../../github/issue/refine/saveEpicOrder";
import { respondRefineRequest } from "./respondRefineRequest";

export async function postRefineOrder(
	req: IncomingMessage,
	res: ServerResponse,
): Promise<void> {
	await respondRefineRequest(
		req,
		res,
		refineOrderRequestSchema,
		(request) => {
			saveEpicOrder(request);
			console.log(
				`github-issue-refine: saved the sub-issue order of ${request.epic.repo}#${request.epic.number}`,
			);
			respondJson(res, 200, { status: "saved" });
		},
		"Give the epic and the stories in their new order",
	);
}
