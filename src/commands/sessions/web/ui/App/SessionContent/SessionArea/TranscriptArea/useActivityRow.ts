import type { SessionInfo } from "../../../../types";
import { formatToolElapsed } from "../../../../../../../../shared/formatToolElapsed";
import { useTickingSeconds } from "./useTickingSeconds";

function activityText(session: SessionInfo): string | undefined {
	if (session.status !== "running") return undefined;
	if (session.sdkInterrupting) return "Stopping turn…";
	return session.sdkActivity ?? "Working";
}

export function useActivityRow(session: SessionInfo) {
	const activity = activityText(session);
	const elapsed = useTickingSeconds(
		activity && !session.sdkInterrupting
			? session.sdkActivityElapsed
			: undefined,
	);
	if (!activity) return undefined;
	return {
		text: activity,
		suffix: elapsed === undefined ? undefined : formatToolElapsed(elapsed),
	};
}
