import type { IncomingMessage, ServerResponse } from "node:http";
import { respondJson } from "../../../../shared/web";
import { readJsonBody } from "../readJsonBody";
import { clientTimingsSchema } from "./clientTimingsSchema";
import { formatClientTiming } from "./formatClientTiming";

export async function clientTimings(
	req: IncomingMessage,
	res: ServerResponse,
): Promise<void> {
	const parsed = clientTimingsSchema.safeParse(
		await readJsonBody(req).catch(() => undefined),
	);
	if (!parsed.success) {
		respondJson(res, 400, { error: "Invalid client timings body" });
		return;
	}
	for (const timing of parsed.data.timings)
		console.log(formatClientTiming(timing));
	respondJson(res, 200, { received: parsed.data.timings.length });
}
