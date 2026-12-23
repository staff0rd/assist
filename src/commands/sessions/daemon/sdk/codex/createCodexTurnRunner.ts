import type { Codex } from "@openai/codex-sdk";
import { daemonLog } from "../../daemonLog";
import type { DrivenSessionDriver } from "../DrivenSessionDriver";
import { emitClearedSdkState } from "../emitClearedSdkState";
import type { codexSdkOptions } from "./codexSdkOptions";
import { createCodexTurnRecorder } from "./createCodexTurnRecorder";
import { withCodexTurnUsage } from "./withCodexTurnUsage";

type DriverContext = Pick<
	Parameters<DrivenSessionDriver["start"]>[0],
	"opts" | "label" | "abort" | "control"
>;

/* why: the Codex SDK has no built-in /clear, so the runner swaps in a fresh
 * thread; its first turn's thread.started rebinds the session's conversation. */
async function* noEvents(): AsyncGenerator<never> {}

export function createCodexTurnRunner(
	codex: Codex,
	options: ReturnType<typeof codexSdkOptions>["thread"],
	{ opts, label, abort, control }: DriverContext,
) {
	let thread = opts.resumeId
		? codex.resumeThread(opts.resumeId, options)
		: codex.startThread(options);
	const recordTurn = createCodexTurnRecorder(
		label,
		opts.sessionId,
		control.emit,
	);
	return async (text: string, signal: AbortSignal) => {
		if (text.trim() === "/clear") {
			thread = codex.startThread(options);
			daemonLog(`${label} codex sdk /clear: new thread started`);
			emitClearedSdkState(control.emit);
			return noEvents();
		}
		const { events } = await thread.runStreamed(text, {
			signal: AbortSignal.any([abort.signal, signal]),
		});
		return withCodexTurnUsage(
			events,
			(usage) => void recordTurn(thread.id, usage),
		);
	};
}
