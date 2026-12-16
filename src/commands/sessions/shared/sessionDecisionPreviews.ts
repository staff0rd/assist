import type { PrPreview } from "./SessionInfoBase";
import { sessionOpenPreviews } from "./sessionOpenPreviews";

/** The open previews awaiting a decision, newest first: every tab but shows. */
export function sessionDecisionPreviews(
	session: Parameters<typeof sessionOpenPreviews>[0],
): PrPreview[] {
	return sessionOpenPreviews(session).filter((p) => p.kind !== "show");
}
