import type { WindowOwner } from "../../../../extension/browserLink/types";
import { readDaemonPidFile } from "../../../daemon/readDaemonPidFile";
import { requestDaemonReply } from "../../../daemon/requestDaemonReply";

/** Everyone who may have a window: the sessions the daemon runs, those this web server has `seen`, and commands run outside a session. */
export async function liveWindowOwners(seen: string[]): Promise<WindowOwner[]> {
	const reply = await requestDaemonReply<{
		sessions: { id: string; node?: string }[];
	}>({ type: "ping" }, "sessions");
	const pid = readDaemonPidFile();
	const live = (reply?.sessions ?? [])
		.filter(({ node }) => node === undefined)
		.map(({ id }) => `${pid}-${id}`);
	return [
		{},
		...[...new Set([...live, ...seen])].map((session) => ({ session })),
	];
}
