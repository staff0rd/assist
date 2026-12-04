import { forkSession } from "@anthropic-ai/claude-agent-sdk";
import { sendTo } from "./broadcast";
import { daemonLog } from "./daemonLog";
import { routed } from "./routed";
import { type RewindResult, rewindSession } from "./rewindSession";

export const handleRewind = routed((client, m, d) => {
	const id = String(d.sessionId);
	const reply = (result: RewindResult) =>
		sendTo(client, { type: "rewound", requestId: d.requestId, ...result });
	const session = m.session(id);
	if (!session) {
		daemonLog(`rewind ignored: session ${id} was not found`);
		reply({ ok: false, reason: `Session ${id} was not found` });
		return;
	}
	void rewindSession(session, String(d.rewindTo), {
		fork: forkSession,
		bind: m.io.rebind,
		restart: (sessionId) => m.restart(sessionId),
	}).then(reply);
});
