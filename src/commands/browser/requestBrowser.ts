import type {
	BrowserOp,
	BrowserRelayReply,
	BrowserRequest,
} from "../extension/browserLink/types";
import { postBrowserRequest } from "./postBrowserRequest";

export type BrowserTarget = { server: string; browser?: string };

export async function requestBrowser<O extends BrowserOp>(
	{ server, browser }: BrowserTarget,
	request: BrowserRequest & { op: O },
): Promise<BrowserRelayReply<O>> {
	let answer: Awaited<ReturnType<typeof postBrowserRequest>>;
	try {
		answer = await postBrowserRequest(server, { ...request, browser });
	} catch (error) {
		if (error instanceof Error && error.name === "TimeoutError")
			throw new Error(`the assist web server at ${server} did not answer`);
		throw new Error(
			`assist web server unreachable at ${server}; start it with \`assist sessions web\``,
		);
	}
	const data = answer.body as BrowserRelayReply | { error?: string };
	if (answer.status !== 200)
		throw Object.assign(
			new Error(
				`${"error" in data && data.error ? data.error : `assist web server returned ${answer.status}`} (${server})`,
			),
			{ status: answer.status },
		);
	return data as BrowserRelayReply<O>;
}
