import { z } from "zod";
import type { Prediction } from "./AutopilotRecord";

const predictionsSchema = z.array(
	z.object({
		id: z.string().min(1),
		status: z.enum(["pending", "pass", "fail"]),
		detail: z.string().optional(),
	}),
);

export function parsePredictions(
	output: string,
): { ok: true; predictions: Prediction[] } | { ok: false; reason: string } {
	let json: unknown;
	try {
		json = JSON.parse(output);
	} catch {
		return { ok: false, reason: "output is not valid JSON" };
	}
	const parsed = predictionsSchema.safeParse(json);
	if (!parsed.success)
		return {
			ok: false,
			reason: `output does not match [{ id, status, detail }]: ${parsed.error.issues[0]?.message ?? "invalid"}`,
		};
	return { ok: true, predictions: parsed.data };
}
