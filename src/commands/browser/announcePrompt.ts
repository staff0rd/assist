import { randomUUID } from "node:crypto";
import type {
	BrowserRequest,
	RelayedAsk,
} from "../extension/browserLink/types";
import { signalBrowserPrompt } from "../sessions/signalBrowserPrompt";
import { inWebSession } from "../sessions/shared/inWebSession";
import { askInPane } from "./askInPane";
import { inDeferredRun } from "./inDeferredRun";
import { raisePrompt } from "./raisePrompt";

type Announced = { wants: string; id: string; ask?: RelayedAsk };

/** Tells the user's session about a prompt open in Firefox, until it is closed. */
export function announcePrompt(
	server: string,
	request: BrowserRequest,
	{ wants, id, ask }: Announced,
	onSessionClosed: (reason: string) => void = () => {},
): { close: () => void; askAgain: (next: Announced) => boolean } {
	const places = ask?.signin
		? "the request is in the session's preview pane"
		: "the request is in the session's preview pane and in Firefox";
	const where = ask && inWebSession() ? places : "the prompt is in Firefox";
	// why: a deferred run's output reaches the agent only after the user has answered
	if (!inDeferredRun())
		console.error(`Waiting for the user to let assist ${wants}: ${where}`);
	const promptId = randomUUID();
	const { doing } = request;
	const closers = [
		signalBrowserPrompt(wants, () => raisePrompt(server, id), promptId),
	];
	let step = 0;
	function openPane(asked: RelayedAsk): void {
		const mine = ++step;
		const prompt = { id, promptId, wants, doing, script: asked.script };
		closers.push(
			askInPane(
				server,
				{ ...prompt, ask: asked },
				onSessionClosed,
				() => mine === step,
			),
		);
	}
	if (ask) openPane(ask);
	return {
		close: () => closers.forEach((close) => close()),
		/** Puts the next step of the same sign-in in the pane, in place of the last; false when it is not one. */
		askAgain(next): boolean {
			if (!ask?.signin || !next.ask?.signin) return false;
			if (next.id !== id || next.wants !== wants) return false;
			openPane(next.ask);
			return true;
		},
	};
}
