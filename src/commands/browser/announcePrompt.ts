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

/** Tells the user's session about a prompt open in Firefox; returns a function that withdraws it. */
export function announcePrompt(
	server: string,
	request: BrowserRequest,
	{ wants, id, ask }: { wants: string; id: string; ask?: RelayedAsk },
	onSessionClosed: (reason: string) => void = () => {},
): () => void {
	const places = ask?.signin
		? "the request is in the session's preview pane"
		: "the request is in the session's preview pane and in Firefox";
	const where = ask && inWebSession() ? places : "the prompt is in Firefox";
	// why: a deferred run's output reaches the agent only after the user has answered
	if (!inDeferredRun())
		console.error(`Waiting for the user to let assist ${wants}: ${where}`);
	const promptId = randomUUID();
	const { doing } = request;
	const script = ask?.script;
	const closers = [
		signalBrowserPrompt(wants, () => raisePrompt(server, id), promptId),
		...(ask
			? [
					askInPane(
						server,
						{ id, promptId, wants, doing, script, ask },
						onSessionClosed,
					),
				]
			: []),
	];
	return () => closers.forEach((close) => close());
}
