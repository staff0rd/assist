import { formatLocalTime } from "../../shared/formatLocalTime";
import { daemonDeniedMessage } from "../sessions/daemon/daemonDeniedMessage";
import { requestDaemonReply } from "../sessions/daemon/requestDaemonReply";
import type { AutopilotStatus } from "../sessions/daemon/autopilot/AutopilotStatus";
import { formatLastRun } from "./formatLastRun";

export async function lastRun(): Promise<void> {
	const cwd = process.cwd();
	const reply = await requestDaemonReply<{ status: AutopilotStatus | null }>(
		{ type: "autopilot-status", cwd },
		"autopilot-status",
	);
	if (!reply) {
		console.error(
			(await daemonDeniedMessage()) ?? "The sessions daemon is not running.",
		);
		process.exitCode = 1;
		return;
	}
	if (!reply.status) {
		console.log(`No autopilot schedule is set for ${cwd}.`);
		return;
	}
	console.log(
		formatLastRun(reply.status, (iso) => formatLocalTime(iso)).join("\n"),
	);
}
