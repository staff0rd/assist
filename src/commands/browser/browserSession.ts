import { readDaemonPidFile } from "../sessions/daemon/readDaemonPidFile";

/** Names the session a command runs in, or undefined outside one. */
export function browserSession(): string | undefined {
	const id = process.env.ASSIST_SESSION_ID;
	if (!id) return undefined;
	// why: ids start again from 1 when the daemon restarts, and a new session must not take over an old one's window
	return `${readDaemonPidFile() ?? "no-daemon"}-${id}`;
}
