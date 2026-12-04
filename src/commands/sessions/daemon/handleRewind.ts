import { forkSession } from "@anthropic-ai/claude-agent-sdk";
import { harnessAdapter } from "../../../shared/harnessAdapters/harnessAdapter";
import { sendTo } from "./broadcast";
import { daemonLog } from "./daemonLog";
import { haltSdkTurn } from "./haltSdkTurn";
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
		halt: haltSdkTurn,
		resumable: (s) => harnessAdapter(s.harness).conversation.findResumable(s),
		restart: (sessionId) => m.restart(sessionId),
	}).then(reply);
});
