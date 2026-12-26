import { type BrowserTarget, requestBrowser } from "../requestBrowser";

/** The host of the page embedded by the iframe at `frame`, asking the user to let assist reach it when needed. Sends no credentials. */
export async function frameHost(
	options: BrowserTarget & { url?: string; doing: string },
	frame: string,
): Promise<string> {
	const reply = await requestBrowser(options, {
		op: "signin",
		url: options.url,
		doing: options.doing,
		frame,
	});
	if (!reply.ok) throw new Error(reply.error);
	if (!reply.result.host)
		throw new Error(
			`the embedded page at ${frame} is not on a website; open its sign-in form first`,
		);
	return reply.result.host;
}
