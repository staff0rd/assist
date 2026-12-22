import type { IncomingMessage, ServerResponse } from "node:http";
import { respondJson } from "../../../shared/web";
import type { AdvicePayload } from "../../advise/AdvicePayload";
import { composeAdvicePayload } from "../../advise/composeAdvicePayload";
import { getCwdParam } from "./getCwdParam";

export async function getAdvicePayload(
	req: IncomingMessage,
	res: ServerResponse,
): Promise<void> {
	const cwd = getCwdParam(req, res);
	if (!cwd) return;
	try {
		respondJson(res, 200, {
			...(await composeAdvicePayload(cwd)),
			server: `http://localhost:${req.socket.localPort}`,
		} satisfies AdvicePayload);
	} catch (error) {
		respondJson(res, 500, {
			error:
				error instanceof Error
					? error.message
					: "Failed to compose session instructions",
		});
	}
}
