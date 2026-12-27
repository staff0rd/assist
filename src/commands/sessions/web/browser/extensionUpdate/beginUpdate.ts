import { randomUUID } from "node:crypto";
import type { AgentLink } from "../agentLinkFor";
import { markWindows } from "./markWindows";
import { restartForUpdate } from "./restartForUpdate";
import type { UpdateDeps } from "./types";

/** Holds the agent profile's commands while it restarts for a packed version. */
export async function beginUpdate(
	deps: UpdateDeps,
	{ browser }: AgentLink,
	{ version, pid }: { version: string; pid: number },
): Promise<void> {
	const profile = deps.profile();
	const code = randomUUID();
	const release = deps.agent.holdCommands(browser);
	try {
		const marks = await markWindows(deps, profile, code);
		await restartForUpdate(
			deps,
			{
				profile,
				version,
				state: "restarting",
				at: Date.now(),
				port: deps.port,
				browser,
				pid,
				code,
				windows: marks.count,
			},
			marks.undo,
		);
	} finally {
		release();
	}
}
