import { attemptsFor } from "./attemptsFor";
import { createUpdateCheck } from "./createUpdateCheck";
import { describeUpdate } from "./describeUpdate";
import { oneAtATime } from "./oneAtATime";
import { resumeUpdate } from "./resumeUpdate";
import type { UpdateDeps } from "./types";
import { updateBlocker } from "./updateBlocker";

/** Restarts the agent profile when a newer extension is packed and nothing is using it. */
export function createExtensionUpdate(deps: UpdateDeps) {
	const attempts = attemptsFor(deps);
	const check = createUpdateCheck(deps, attempts);
	const once = oneAtATime();

	return {
		tick: () => once(check.run),
		resume: () => once(() => resumeUpdate(deps)),
		/** What the agent profile's newer build is waiting for, if there is one. */
		async describe(version: string): Promise<string | undefined> {
			const packed = await deps.newerPacked(version);
			if (!packed) return undefined;
			const link = deps.agent.link(deps.profile());
			return describeUpdate({
				packed,
				attempt: attempts.at(packed),
				leftRunning: check.leftRunning(),
				blocker: link && updateBlocker(link, Date.now()),
			});
		},
		/** Why the last build was not installed, for when the agent profile is not there to ask. */
		failure(): string | undefined {
			const failed = attempts.failed();
			return (
				failed &&
				`Installing the assist extension v${failed.version} in it failed: ${failed.reason}`
			);
		},
	};
}
