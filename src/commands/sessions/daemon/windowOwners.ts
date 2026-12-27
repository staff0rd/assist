import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { daemonPaths } from "./daemonPaths";
import { readDaemonPidFile } from "./readDaemonPidFile";

/** The owners that a daemon's restored sessions had before it, by the ids they have in it. */
type Restored = { pid: number; owners: Record<string, string> };

const path = join(daemonPaths.dir, "window-owners.json");

function load(): Restored | undefined {
	try {
		return JSON.parse(readFileSync(path, "utf8")) as Restored;
	} catch {
		return undefined;
	}
}

// why: ids start again from 1 when the daemon restarts, and a new session must not take over an old one's window
const firstOwner = (pid: number | undefined, id: string) =>
	`${pid ?? "no-daemon"}-${id}`;

function current(): Restored["owners"] {
	const restored = load();
	return restored && restored.pid === readDaemonPidFile()
		? restored.owners
		: {};
}

/** Names whose a browser window is, the same for a session's whole life although its id changes when the daemon restarts. */
export const windowOwners = {
	of: (sessionId: string): string =>
		current()[sessionId] ?? firstOwner(readDaemonPidFile(), sessionId),
	/** The id that an owner's session has now. */
	sessionId: (owner: string): string | undefined =>
		Object.entries(current()).find(([, known]) => known === owner)?.[0] ??
		owner.split("-").at(-1),
	/** Carries owners over to a newly started daemon, given the id each session had and the one it has now. */
	restore(ids: Map<string, string>, pid = process.pid): void {
		const before = load();
		const owners = before
			? Object.fromEntries(
					[...ids].map(([old, id]) => [
						id,
						before.owners[old] ?? firstOwner(before.pid, old),
					]),
				)
			: {};
		writeFileSync(path, JSON.stringify({ pid, owners } satisfies Restored));
	},
};
