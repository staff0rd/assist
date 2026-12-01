import { latestServerRun } from "./latestServerRun";
import type { SessionManager } from "./SessionManager";

type ResolvedTarget =
	| { sessionId: string; exited?: "done" | "error" }
	| { error: string };

type ServerTarget = { origin: string; group?: string };

export function resolveOutputTarget(
	m: SessionManager,
	d: Record<string, unknown>,
): ResolvedTarget {
	const server = d.server as ServerTarget | undefined;
	if (!server) return { sessionId: d.sessionId as string };
	let lookup: ReturnType<typeof latestServerRun> = {};
	m.update((sessions) => {
		lookup = latestServerRun(sessions, server.origin, server.group);
		return false;
	});
	const { run, liveGroups } = lookup;
	if (liveGroups)
		return {
			error: `Live server runs for ${server.origin} in several groups (${liveGroups.join(", ")}); pass one with --server <group>`,
		};
	if (!run)
		return {
			error: `No live server run for ${server.origin}${server.group ? ` (${server.group})` : ""}`,
		};
	return run.status === "done" || run.status === "error"
		? { sessionId: run.id, exited: run.status }
		: { sessionId: run.id };
}
