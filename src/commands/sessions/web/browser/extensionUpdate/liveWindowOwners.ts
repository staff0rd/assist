import type { WindowOwner } from "../../../../extension/browserLink/types";
import { requestDaemonReply } from "../../../daemon/requestDaemonReply";
import { windowOwners } from "../../../daemon/windowOwners";

/** Everyone who may have a window: the sessions the daemon runs, those this web server has `seen`, and commands run outside a session. */
export async function liveWindowOwners(seen: string[]): Promise<WindowOwner[]> {
	const reply = await requestDaemonReply<{
		sessions: { id: string; node?: string }[];
	}>({ type: "ping" }, "sessions");
	// why: `assist update` restarts the daemon too, and going on without its answer would lose sessions' windows
	if (!reply)
		throw new Error("the sessions daemon did not say which sessions are open");
	const live = reply.sessions
		.filter(({ node }) => node === undefined)
		.map(({ id }) => windowOwners.of(id));
	return [
		{},
		...[...new Set([...live, ...seen])].map((session) => ({ session })),
	];
}
