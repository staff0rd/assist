import { readDaemonPidFile } from "../../../daemon/readDaemonPidFile";
import { requestDaemonReply } from "../../../daemon/requestDaemonReply";

type DaemonSessions = {
	sessions: { id: string; status: string; node?: string }[];
};

const IS_DAEMON_SESSION = /^\d+-/;

/** The owners whose session is done or was dismissed; none when the daemon can't say. */
export async function endedOwners(owners: string[]): Promise<Set<string>> {
	const sessions = owners.filter((owner) => IS_DAEMON_SESSION.test(owner));
	if (!sessions.length) return new Set();
	const reply = await requestDaemonReply<DaemonSessions>(
		{ type: "ping" },
		"sessions",
	);
	const pid = readDaemonPidFile();
	if (!reply || pid === undefined) return new Set();
	const live = new Set(
		reply.sessions
			.filter(({ node, status }) => node === undefined && status !== "done")
			.map(({ id }) => `${pid}-${id}`),
	);
	return new Set(sessions.filter((owner) => !live.has(owner)));
}
