import type { ContextBreakdownReply } from "../../../shared/ContextBreakdown";
import { sendTo } from "./broadcast";
import { daemonLog } from "./daemonLog";
import { routed } from "./routed";

export const handleReadContext = routed((client, m, d) => {
	const id = String(d.sessionId);
	const reply = (result: ContextBreakdownReply) =>
		sendTo(client, {
			type: "context-breakdown",
			requestId: d.requestId,
			...result,
		});
	const noQuery = () => {
		daemonLog(`session ${id} context read: no running query`);
		reply({ ok: false, reason: "no-query" });
	};
	const readContext = m.session(id)?.pty?.sdk?.readContext;
	if (!readContext) return noQuery();
	readContext().then(
		(breakdown) => (breakdown ? reply({ ok: true, breakdown }) : noQuery()),
		(error: unknown) => {
			daemonLog(
				`session ${id} context read failed: ${error instanceof Error ? error.message : String(error)}`,
			);
			reply({ ok: false, reason: "read-failed" });
		},
	);
});
