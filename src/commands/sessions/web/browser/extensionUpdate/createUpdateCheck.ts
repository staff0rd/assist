import type { attemptsFor } from "./attemptsFor";
import { beginUpdate } from "./beginUpdate";
import type { LeftRunning, UpdateDeps } from "./types";
import { updateBlocker } from "./updateBlocker";

// why: looking a process up starts PowerShell on Windows, too much to repeat at every check
const LOOK_AGAIN_MS = 60_000;

/** Looks once for a newer packed extension, and installs it if nothing is in the way. */
export function createUpdateCheck(
	deps: UpdateDeps,
	attempts: ReturnType<typeof attemptsFor>,
) {
	const { agent, firefox } = deps;
	let leftRunning: LeftRunning | undefined;
	let lookAgainAt = 0;

	/** The connected agent profile, when it may be restarted now. */
	function idleLink() {
		const link = agent.link(deps.profile());
		return link && !updateBlocker(link, Date.now()) ? link : undefined;
	}

	return {
		/** Why a Firefox that could otherwise be restarted now was not. */
		leftRunning: () => leftRunning,
		async run(): Promise<void> {
			const connected = agent.link(deps.profile())?.version;
			if (!connected) return;
			attempts.settle(connected);
			const version = await deps.newerPacked(connected);
			if (!version || attempts.at(version) || !idleLink()) return;
			if (Date.now() < lookAgainAt) return;
			const pid = await firefox.processOf(deps.profile());
			leftRunning = typeof pid === "number" ? undefined : pid;
			lookAgainAt = leftRunning ? Date.now() + LOOK_AGAIN_MS : 0;
			// why: a command can have started, or Firefox installed the build, while the process was looked up
			const link = idleLink();
			if (typeof pid !== "number" || link?.version !== connected) return;
			await beginUpdate(deps, link, { version, pid });
		},
	};
}
