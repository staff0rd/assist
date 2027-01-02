import type { UpdateAttempt, UpdateDeps } from "./types";
import { waitForExtension } from "./waitForExtension";

const ADOPT_TIMEOUT_MS = 10_000;

/** Quits the agent profile's own process and starts the profile again. Picks up where it was if a web server stopped part way through. Resolves to why it failed, if it did. */
async function restart(
	{ firefox }: UpdateDeps,
	{ profile, pid }: UpdateAttempt,
): Promise<{ reason: string; stillOpen: boolean } | undefined> {
	const running = await firefox.processOf(profile);
	if (running === pid && !(await firefox.quit(pid)))
		return {
			reason:
				"Firefox did not quit; one of its pages may be asking to confirm that",
			stillOpen: true,
		};
	// why: any other process is one that was already started again
	if (running !== pid && running !== "none") return undefined;
	const notStarted = await firefox.start(profile);
	return notStarted
		? {
				reason: `Firefox could not be started again: ${notStarted}`,
				stillOpen: false,
			}
		: undefined;
}

/** Restarts the agent profile once for a packed extension, and records how that went. */
export async function restartForUpdate(
	deps: UpdateDeps,
	attempt: UpdateAttempt,
	undoMarks: () => Promise<void> = async () => undefined,
): Promise<void> {
	const { agent, attempts } = deps;
	const { profile, version, code, windows } = attempt;
	const finish = (reason?: string) => {
		attempts.set({ ...attempt, state: reason ? "failed" : "done", reason });
		console.log(
			`extension update: v${version} ${reason ? `not installed: ${reason}` : "installed"}`,
		);
	};
	attempts.set(attempt);
	console.log(
		`extension update: restarting the agent profile ${profile} to install v${version}`,
	);
	const failure = await restart(deps, attempt);
	if (failure?.stillOpen) await undoMarks();
	if (failure) return finish(failure.reason);
	const reason = await waitForExtension(agent, { profile, version });
	if (windows > 0)
		await agent
			.ask(profile, { type: "adopt-windows", code, windows }, ADOPT_TIMEOUT_MS)
			.catch((error: Error) =>
				console.log(
					`extension update: could not give sessions their windows back: ${error.message}`,
				),
			);
	finish(reason);
}
