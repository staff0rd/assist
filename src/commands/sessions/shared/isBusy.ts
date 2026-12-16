import type { PrPreview } from "./SessionInfoBase";
import { sessionDecisionPreviews } from "./sessionDecisionPreviews";

export function isBusy(session: {
	status: string;
	node?: string;
	commandType?: string;
	openPreviews?: PrPreview[];
	pendingPrPreview?: PrPreview;
	resumedOverPreviews?: string[];
}): boolean {
	if (session.node !== undefined || session.commandType === "run") return false;
	if (session.status !== "running") return false;
	return sessionDecisionPreviews(session).every((p) =>
		session.resumedOverPreviews?.includes(p.requestId),
	);
}
