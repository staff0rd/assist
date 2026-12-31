import { readFileSync } from "node:fs";
import { z } from "zod";
import { type DocsApproval, docsApprovalSchema } from "./docsApprovalSchema";
import { getDocsApprovalPinPath } from "./getDocsApprovalPinPath";

const PIN_PATTERN = /^\d{3}$/;
const pinStateSchema = z.object({
	pin: z.string(),
	docsApproval: docsApprovalSchema,
});

export function readDocsApprovalPin(pin: string): DocsApproval | undefined {
	if (!PIN_PATTERN.test(pin)) return undefined;
	try {
		const state = pinStateSchema.parse(
			JSON.parse(readFileSync(getDocsApprovalPinPath(pin), "utf8")),
		);
		return state.pin === pin ? state.docsApproval : undefined;
	} catch {
		return undefined;
	}
}
