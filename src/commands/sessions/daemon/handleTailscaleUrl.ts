import { daemonLog } from "./daemonLog";
import type { Handler } from "./routed";
import type { Session } from "./types";

function ignoredReason(
	session: Session | undefined,
	url: unknown,
): string | undefined {
	if (!session) return "unknown session";
	if (session.commandType !== "run") return "not a run session";
	// why: the reporting process is the one being replaced
	if (session.pendingRestart) return "session is relaunching";
	if (typeof url !== "string" || !/^https?:\/\//.test(url))
		return "not a web address";
	return undefined;
}

/** Records the Tailscale address `assist run` confirmed for its server. */
export const handleTailscaleUrl: Handler = (_client, m, d) => {
	const session = m.session(d.sessionId as string);
	const ignored = ignoredReason(session, d.url);
	daemonLog(
		`tailscale-url received: id=${d.sessionId} url=${d.url}${ignored ? `; ignored, ${ignored}` : ""}`,
	);
	if (!session || ignored) return;
	m.update(() => {
		session.serverTailscaleUrl = d.url as string;
		return true;
	});
};
