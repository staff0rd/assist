import { formatLocalTime } from "../../shared/formatLocalTime";
import type { AutopilotStatus } from "../sessions/daemon/autopilot/AutopilotStatus";
import { autopilotState } from "./autopilotState";
import { describeTick } from "./describeTick";
import { followUpRequester } from "./followUpRequester";

const time = (iso: string) => formatLocalTime(iso);

export function formatAutopilotStatus(status: AutopilotStatus): string[] {
	return [
		`${status.cwd} · ${status.prompt}`,
		`  State:     ${autopilotState(status)}`,
		...(status.failure
			? [
					`  Failure:   ${[status.failure.item, status.failure.phase, status.failure.reason].filter(Boolean).join(" · ")}`,
				]
			: []),
		`  Every:     ${status.intervalMinutes} min`,
		`  Next tick: ${status.nextTickAt ? time(status.nextTickAt) : "none"}`,
		...(status.followUp
			? [
					`  Follow-up: ${time(status.followUp.at)}, requested by ${followUpRequester(status.followUp)}`,
				]
			: []),
		`  Last tick: ${status.lastTick ? describeTick(status.lastTick, time) : "none yet"}`,
		...(status.running
			? [
					`  Live run:  ${status.running.sessionId} since ${time(status.running.startedAt)}`,
				]
			: []),
	];
}
