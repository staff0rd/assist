import { windowOwners } from "../sessions/daemon/windowOwners";
import { inWebSession } from "../sessions/shared/inWebSession";

/** Names the session a command runs in, or undefined outside one. */
export function browserSession(): string | undefined {
	const id = process.env.ASSIST_SESSION_ID;
	if (!id) return undefined;
	// why: a run in a terminal sets its own id, which the daemon does not know and would take for an ended session
	if (!inWebSession()) return `terminal-${id}`;
	return windowOwners.of(id);
}
