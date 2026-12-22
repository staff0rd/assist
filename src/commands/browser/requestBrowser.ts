import {
	type BrowserOp,
	type BrowserRelayReply,
	type BrowserRequest,
	RELAY_STREAM_TYPE,
	RUN_APPROVAL_TIMEOUT_MS,
	SITE_GRANT_TIMEOUT_MS,
} from "../extension/browserLink/types";
import { readRelayResponse } from "./readRelayResponse";

export type BrowserTarget = { server: string; browser?: string };

const CLI_TIMEOUT_MS = SITE_GRANT_TIMEOUT_MS + 75_000;
const RUN_CLI_TIMEOUT_MS = CLI_TIMEOUT_MS + RUN_APPROVAL_TIMEOUT_MS;

function printWaiting(wants: string): void {
	console.error(
		`Waiting for the user to let assist ${wants}: the prompt is in Firefox`,
	);
}

export async function requestBrowser<O extends BrowserOp>(
	{ server, browser }: BrowserTarget,
	request: BrowserRequest & { op: O },
): Promise<BrowserRelayReply<O>> {
	let answer: Awaited<ReturnType<typeof readRelayResponse>>;
	try {
		const response = await fetch(`${server}/api/browser`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Accept: `${RELAY_STREAM_TYPE}, application/json`,
			},
			body: JSON.stringify({ ...request, browser }),
			signal: AbortSignal.timeout(
				request.op === "run" ? RUN_CLI_TIMEOUT_MS : CLI_TIMEOUT_MS,
			),
		});
		answer = await readRelayResponse(response, printWaiting);
	} catch (error) {
		if (error instanceof Error && error.name === "TimeoutError")
			throw new Error(`the assist web server at ${server} did not answer`);
		throw new Error(
			`assist web server unreachable at ${server}; start it with \`assist sessions web\``,
		);
	}
	const data = answer.body as BrowserRelayReply | { error?: string };
	if (answer.status !== 200)
		throw new Error(
			`${"error" in data && data.error ? data.error : `assist web server returned ${answer.status}`} (${server})`,
		);
	return data as BrowserRelayReply<O>;
}
