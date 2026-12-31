import { approvedRunningCommand } from "./approvedRunningCommand";
import { type SessionClient, sendTo } from "./broadcast";
import { daemonLog } from "./daemonLog";
import { deferredCommandLabel } from "./deferredCommandLabel";
import { deferredPreviewLabel } from "./deferredPreviewLabel";
import type { Session } from "./types";

export function refuseRunningApproved(
	session: Session,
	client: SessionClient,
	d: Record<string, unknown>,
	label: string,
): boolean {
	const previewKey =
		typeof d.previewKey === "string" ? d.previewKey : undefined;
	const running = approvedRunningCommand(session, previewKey);
	if (!running) return false;
	const runningCommand = deferredCommandLabel(running.argv);
	daemonLog(
		`defer-command ${label} refused: session ${session.id} is still running the approved ${runningCommand}`,
	);
	sendTo(client, {
		type: "defer-command-result",
		accepted: false,
		runningCommand,
		runningPreview: deferredPreviewLabel(running),
	});
	return true;
}
