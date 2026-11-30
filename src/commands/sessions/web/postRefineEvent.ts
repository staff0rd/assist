import type { IncomingMessage, ServerResponse } from "node:http";
import { respondJson } from "../../../shared/web";
import { refineEventPrompt } from "../../github/issue/refine/refineEventPrompt";
import { refineEventRequestSchema } from "../../github/issue/refine/refineEventRequestSchema";
import { refineStoryRef } from "../../github/issue/refine/refineStoryRef";
import { requestTypeIntoSession } from "../daemon/requestTypeIntoSession";
import { parseJsonBody } from "./parseJsonBody";

export async function postRefineEvent(
	req: IncomingMessage,
	res: ServerResponse,
): Promise<void> {
	const request = await parseJsonBody(req, refineEventRequestSchema);
	if (!request) {
		respondJson(res, 400, { error: "Invalid refine event" });
		return;
	}
	const { sessionId, event } = request;
	const reply = await requestTypeIntoSession({
		type: "type-prompt",
		sessionId,
		text: refineEventPrompt(event),
	}).catch((error: Error) => ({ ok: false, message: error.message }));
	const subject = event.kind === "order" ? "stories" : refineStoryRef(event);
	console.log(
		`github-issue-refine: ${event.kind} ${subject} -> session ${sessionId}: ${reply.message}`,
	);
	respondJson(
		res,
		reply.ok ? 200 : 502,
		reply.ok ? reply : { error: reply.message },
	);
}
