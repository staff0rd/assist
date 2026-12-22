import type { IncomingMessage, ServerResponse } from "node:http";
import { respondJson } from "../../../../shared/web";
import { readJsonBody } from "../readJsonBody";

type AnswerBody = (
	body: unknown,
	req: IncomingMessage,
	res: ServerResponse,
) => Promise<void> | void;

/** Refuses web pages, which send an Origin header, and hands the parsed body on. */
export function cliOnly(answer: AnswerBody) {
	return async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
		if (req.headers.origin)
			return respondJson(res, 403, { error: "browser relay is CLI-only" });
		await answer(await readJsonBody(req).catch(() => undefined), req, res);
	};
}
