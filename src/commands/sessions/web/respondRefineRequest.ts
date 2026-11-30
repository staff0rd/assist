import type { IncomingMessage, ServerResponse } from "node:http";
import type { z } from "zod";
import { respondJson } from "../../../shared/web";
import { parseJsonBody } from "./parseJsonBody";

export async function respondRefineRequest<T extends z.ZodType>(
	req: IncomingMessage,
	res: ServerResponse,
	schema: T,
	handle: (request: z.infer<T>) => void,
	invalid = "Fill in the title, all of As a / I want / so that (or none), and every criterion before pushing",
): Promise<void> {
	const request = await parseJsonBody(req, schema);
	if (!request) {
		respondJson(res, 400, { error: invalid });
		return;
	}
	try {
		handle(request);
	} catch (error) {
		respondJson(res, 502, { error: (error as Error).message });
	}
}
