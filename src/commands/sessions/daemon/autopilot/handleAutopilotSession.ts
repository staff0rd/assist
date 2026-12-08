import { sendTo } from "../broadcast";
import { daemonLog } from "../daemonLog";
import type { Handler } from "../routed";
import { autopilotScheduler } from "./autopilotScheduler";

/** Whether a session belongs to an autopilot run, when that run's schedule next ticks, and its predictions. */
export const handleAutopilotSession: Handler = (client, manager, data) => {
	const id = typeof data.sessionId === "string" ? data.sessionId : "";
	const autopilot = !!manager.session(id)?.autopilot;
	const contract = autopilot
		? autopilotScheduler.sessionContract(id)
		: undefined;
	daemonLog(
		`autopilot: session ${id} lookup: ${autopilot ? `autopilot, next tick ${contract?.nextTickAt ?? "unknown"}${contract?.predictions ? ", predictions" : ""}` : "not autopilot"}`,
	);
	sendTo(client, { type: "autopilot-session", autopilot, ...contract });
};
