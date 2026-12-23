import {
	type BrowserChoice,
	type BrowserRequest,
	RELAY_STREAM_TYPE,
	RUN_APPROVAL_TIMEOUT_MS,
	SITE_GRANT_TIMEOUT_MS,
} from "../extension/browserLink/types";
import { signalBrowserPrompt } from "../sessions/signalBrowserPrompt";
import { raisePrompt } from "./raisePrompt";
import { readRelayResponse } from "./readRelayResponse";

const CLI_TIMEOUT_MS = SITE_GRANT_TIMEOUT_MS + 75_000;
const RUN_CLI_TIMEOUT_MS = CLI_TIMEOUT_MS + RUN_APPROVAL_TIMEOUT_MS;

function printWaiting(wants: string): void {
	console.error(
		`Waiting for the user to let assist ${wants}: the prompt is in Firefox`,
	);
}

export async function postBrowserRequest(
	server: string,
	request: BrowserRequest & { browser: BrowserChoice },
): ReturnType<typeof readRelayResponse> {
	let release: (() => void) | undefined;
	const onAnswered = () => {
		release?.();
		release = undefined;
	};
	try {
		const response = await fetch(`${server}/api/browser`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Accept: `${RELAY_STREAM_TYPE}, application/json`,
			},
			body: JSON.stringify(request),
			signal: AbortSignal.timeout(
				request.op === "run" ? RUN_CLI_TIMEOUT_MS : CLI_TIMEOUT_MS,
			),
		});
		return await readRelayResponse(response, {
			onWaiting: (wants, id) => {
				onAnswered();
				printWaiting(wants);
				release = signalBrowserPrompt(wants, () => raisePrompt(server, id));
			},
			onAnswered,
		});
	} finally {
		onAnswered();
	}
}
