import { randomUUID } from "node:crypto";
import type {
	BrowserRequest,
	RelayedAsk,
} from "../extension/browserLink/types";
import { signalBrowserPrompt } from "../sessions/signalBrowserPrompt";
import { askInPane } from "./askInPane";
import { raisePrompt } from "./raisePrompt";
import { sayWaiting } from "./sayWaiting";

type Announced = { wants: string; id: string; ask?: RelayedAsk };

/** Tells the user's session about a prompt open in Firefox, until it is closed. */
export function announcePrompt(
	server: string,
	request: BrowserRequest,
	{ wants, id, ask }: Announced,
	onSessionClosed: (reason: string) => void = () => {},
): { close: () => void; askAgain: (next: Announced) => boolean } {
	sayWaiting(wants, ask);
	const promptId = randomUUID();
	const { doing } = request;
	const item = request.op === "signin-form" ? request.item : undefined;
	const closers = [
		signalBrowserPrompt(wants, () => raisePrompt(server, id), promptId),
	];
	let step = 0;
	function openPane(asked: RelayedAsk): void {
		const mine = ++step;
		const prompt = { id, promptId, wants, doing, item, script: asked.script };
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
