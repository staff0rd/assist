import { previewName } from "../shared/previewName";
import { sendTo } from "./broadcast";
import { daemonLog } from "./daemonLog";
import { deferredCommandEnv } from "./deferredCommandEnv";
import { deferredCommandLabel } from "./deferredCommandLabel";
import { findReplaceablePreview } from "./findReplaceablePreview";
import type { Handler } from "./routed";
import { refuseRunningApproved } from "./refuseRunningApproved";
import { startDeferredCommand } from "./startDeferredCommand";

export const handleDeferCommand: Handler = (client, m, d) => {
	const id = String(d.sessionId);
	const argv = Array.isArray(d.argv) ? d.argv.map(String) : [];
	const label = deferredCommandLabel(argv);
	if (argv.length === 0) {
		daemonLog(`defer-command declined: session ${id} sent an empty argv`);
		sendTo(client, { type: "defer-command-result", accepted: false });
		return;
	}
	const session = m.session(id);
	if (!session?.pty || session.status === "done") {
		daemonLog(
			`defer-command ${label} declined: session ${id} is not a live session`,
		);
		sendTo(client, { type: "defer-command-result", accepted: false });
		return;
	}
	if (refuseRunningApproved(session, client, d, label)) return;
	const env = (d.env ?? {}) as Record<string, string>;
	const command = {
		argv,
		previewKey: typeof d.previewKey === "string" ? d.previewKey : undefined,
		stdin: typeof d.stdin === "string" ? d.stdin : undefined,
		cwd: String(d.cwd),
		env: deferredCommandEnv(env),
	};
	const replaced = findReplaceablePreview(session, command.previewKey);
	const pid = startDeferredCommand(m, session, command, env);
	daemonLog(
		`defer-command ${label} started: session ${id} pid ${pid ?? "none"}`,
	);
	sendTo(client, {
		type: "defer-command-result",
		accepted: true,
		replacedPreview: replaced && previewName(replaced.preview),
	});
};
