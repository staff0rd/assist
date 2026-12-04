import { skillInvocation } from "../../../../shared/harnessAdapters/skillInvocation";
import { daemonLog } from "../daemonLog";
import type { DeferredDeliveryHost } from "../DeferredDeliveryHost";
import { deliverToSession } from "../deliverToSession";
import type { Session } from "../types";

function skipReason(session: Session | undefined): string | undefined {
	if (!session) return "not found";
	if (session.commandType === "run" || session.server)
		return "not an agent session";
	if (!session.pty || session.status === "done" || session.status === "error")
		return `not live (${session.status})`;
	return undefined;
}

/** Returns whether the session took part, so the caller knows to broadcast. */
export function startWrapUp(
	host: DeferredDeliveryHost,
	id: string,
	note: string,
): boolean {
	const session = host.session(id);
	const skip = skipReason(session);
	if (!session || skip) {
		daemonLog(`wrap-up skipped session ${id}: ${skip}`);
		return false;
	}
	const prompt = skillInvocation(session.harness, "wrap-up", note);
	if (session.status === "waiting") {
		session.pendingWrapUp = { stage: "sent", prompt };
		deliverToSession(host, id, prompt, `wrap-up for session ${id}`);
		return true;
	}
	session.pendingWrapUp = { stage: "queued", prompt };
	daemonLog(
		`wrap-up queued for session ${id} until it goes idle (${session.status})`,
	);
	return true;
}
