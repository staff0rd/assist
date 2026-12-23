import { type SessionClient, sendTo } from "./broadcast";
import { daemonLog } from "./daemonLog";

export type SwitchOutcome = { title: string } | { error: string };

// why: under the CLI's own 5s timeout, so the user is told which node did not answer
const REPLY_TIMEOUT_MS = 3_000;

/** Switches forwarded to a linked node, waiting for its outcome. */
export class PendingSwitches {
	private readonly waiting = new Map<string, (o: SwitchOutcome) => void>();

	add(requestId: string, node: string, client: SessionClient): void {
		const settle = (outcome: SwitchOutcome) => {
			clearTimeout(timer);
			this.waiting.delete(requestId);
			daemonLog(
				`switch-session: ${node} ${"error" in outcome ? `refused: ${outcome.error}` : "showed it"}`,
			);
			sendTo(client, { type: "switch-result", ...outcome });
		};
		const timer = setTimeout(
			() =>
				settle({
					error: `The dashboard you used last is on ${node}, which did not answer`,
				}),
			REPLY_TIMEOUT_MS,
		);
		timer.unref?.();
		this.waiting.set(requestId, settle);
	}

	settle(requestId: unknown, outcome: SwitchOutcome): void {
		const settle = this.waiting.get(String(requestId));
		if (settle) settle(outcome);
		else daemonLog(`switch-session: late or unknown reply ${requestId}`);
	}
}
