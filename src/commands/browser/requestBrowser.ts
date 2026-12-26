import { loadConfig } from "../../shared/loadConfig";
import type {
	BrowserOp,
	BrowserRelayReply,
	BrowserRequest,
} from "../extension/browserLink/types";
import { browserSession } from "./browserSession";
import { postBrowserRequest } from "./postBrowserRequest";
import { serverUnreachable } from "./serverUnreachable";

export type BrowserTarget = { server: string; browser?: string };

export async function requestBrowser<O extends BrowserOp>(
	{ server, browser }: BrowserTarget,
	request: BrowserRequest & { op: O },
): Promise<BrowserRelayReply<O>> {
	const choice = browser ?? {
		agentProfile: loadConfig().browser.agentProfile,
		session: browserSession(),
	};
	let answer: Awaited<ReturnType<typeof postBrowserRequest>>;
	try {
		answer = await postBrowserRequest(server, { ...request, browser: choice });
	} catch (error) {
		if (error instanceof Error && error.name === "TimeoutError")
			throw new Error(`the assist web server at ${server} did not answer`);
		throw serverUnreachable(server);
	}
	if (answer.status === 400)
		throw new Error(
			`the assist web server at ${server} refused the request; restart it if it was started before assist was last updated`,
		);
	const data = answer.body as BrowserRelayReply | { error?: string };
	if (answer.status !== 200)
		throw Object.assign(
			new Error(
				`${"error" in data && data.error ? data.error : `assist web server returned ${answer.status}`} (${server})`,
			),
			{ status: answer.status },
		);
	const reply = data as BrowserRelayReply<O>;
	if (reply.notice) console.error(reply.notice);
	return reply;
}
