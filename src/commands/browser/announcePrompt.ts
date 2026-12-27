import { randomUUID } from "node:crypto";
import type {
	BrowserRequest,
	RelayedAsk,
} from "../extension/browserLink/types";
import { signalBrowserPrompt } from "../sessions/signalBrowserPrompt";
import { asksForGrant } from "../sessions/web/browser/asksForGrant";
import { askInPane } from "./askInPane";
import { raisePrompt } from "./raisePrompt";

/** Tells the user's session about a prompt open in Firefox; returns a function that withdraws it. */
export function announcePrompt(
	server: string,
	request: BrowserRequest,
	{ wants, id, ask }: { wants: string; id: string; ask?: RelayedAsk },
): () => void {
	console.error(
		`Waiting for the user to let assist ${wants}: the prompt is in Firefox`,
	);
	const promptId = randomUUID();
	const { doing } = request;
	const script =
		request.op === "run" && !asksForGrant(wants) ? request.code : undefined;
	const closers = [
		signalBrowserPrompt(wants, () => raisePrompt(server, id), promptId),
		...(ask
			? [askInPane(server, { id, promptId, wants, doing, script, ask })]
			: []),
	];
	return () => closers.forEach((close) => close());
}
