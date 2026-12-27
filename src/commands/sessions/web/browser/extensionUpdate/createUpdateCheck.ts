import type { attemptsFor } from "./attemptsFor";
import { beginUpdate } from "./beginUpdate";
import type { UpdateDeps } from "./types";
import { updateBlocker } from "./updateBlocker";

/** Looks once for a newer packed extension, and installs it if nothing is in the way. */
export function createUpdateCheck(
	deps: UpdateDeps,
	attempts: ReturnType<typeof attemptsFor>,
) {
	const { agent, firefox } = deps;
	let untellable = false;

	/** The connected agent profile, when it may be restarted now. */
	function idleLink() {
		const link = agent.link(deps.profile());
		return link && !updateBlocker(link, Date.now()) ? link : undefined;
	}

	return {
		/** Whether its process can't be told from another profile's. */
		untellable: () => untellable,
		async run(): Promise<void> {
			const connected = agent.link(deps.profile())?.version;
			if (!connected) return;
			attempts.settle(connected);
			const version = await deps.newerPacked(connected);
			if (!version || attempts.at(version) || !idleLink()) return;
			const pid = await firefox.processOf(deps.profile());
			untellable = typeof pid !== "number";
			// why: a command can have started, or Firefox installed the build, while the process was looked up
			const link = idleLink();
			if (typeof pid !== "number" || link?.version !== connected) return;
			await beginUpdate(deps, link, { version, pid });
		},
	};
}
