import { formatItemId } from "../../../backlog/formatItemId";
import type { AutopilotDeps } from "./AutopilotDeps";
import type { AutopilotFailure } from "./AutopilotRecord";
import type { AutopilotSessionState } from "./autopilotSessionState";

export type AutopilotRunFailure = Omit<AutopilotFailure, "at"> & {
	/** The root errored before completing its first turn, so no work was done. */
	preTurn?: boolean;
};

/** Why a run that just ended failed: its root or a backlog session it started errored. */
export function runFailure(
	deps: AutopilotDeps,
	rootId: string,
	state: AutopilotSessionState,
): AutopilotRunFailure | undefined {
	if (state === "errored") {
		const link = deps.sessionLink(rootId);
		const error = link?.error;
		return {
			sessionId: rootId,
			reason: `the autopilot session errored${error ? `: ${error}` : ""}`,
			...(link?.turnCompleted === false && { preTurn: true }),
		};
	}
	const errored = deps.runItems(rootId).find((run) => run.error);
	if (!errored) return undefined;
	return {
		item: formatItemId(errored.itemId),
		phase: deps.sessionLink(errored.sessionId)?.phase,
		sessionId: errored.sessionId,
		reason: `its backlog session errored: ${errored.error}`,
	};
}
