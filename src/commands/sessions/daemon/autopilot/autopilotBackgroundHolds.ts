import type { Session } from "../types";
import type { AutopilotHeldMember } from "./AutopilotDeps";
import { activityPhaseLabel } from "./activityPhaseLabel";
import { autopilotSessionState } from "./autopilotSessionState";
import { quietMember } from "./quietMember";

const heldOnBackground = (session: Session) =>
	quietMember(session) && !!session.sdkBackgroundTasks?.length;

/** The run's sessions still live, its root included, when all of them are idle on background tasks. */
export function autopilotBackgroundHolds(
	root: Session | undefined,
	run: Session[],
	now: number,
): AutopilotHeldMember[] {
	const members = run.filter(
		(s) => s.id !== root?.id && s.status !== "done" && s.status !== "error",
	);
	const live =
		root && autopilotSessionState(root) === "live"
			? [root, ...members]
			: members;
	if (!live.length || !live.every(heldOnBackground)) return [];
	return live.map((s) => ({
		sessionId: s.id,
		...(s.id === root?.id
			? { root: true }
			: {
					itemId: s.activity?.itemId,
					phase: activityPhaseLabel(s.activity),
				}),
		taskAgeMs: now - (s.sdkBackgroundTasksSince ?? s.waitingSince ?? now),
	}));
}
