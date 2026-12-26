import { type BrowserTarget, requestBrowser } from "../requestBrowser";

export async function tabHost(
	options: BrowserTarget & { url?: string },
): Promise<string> {
	const reply = await requestBrowser(options, {
		op: "status",
		url: options.url,
	});
	if (!reply.ok) throw new Error(reply.error);
	if (reply.result.noWindow)
		throw new Error(
			"this session has no browser window yet; open the sign-in page with `assist browser navigate <url>` first",
		);
	const { protocol, hostname } = new URL(reply.result.tabUrl || "about:blank");
	if (!/^https?:$/.test(protocol) || !hostname)
		throw new Error(
			`the tab is not on a website (${reply.result.tabUrl || "no URL"}); open the sign-in page first`,
		);
	return hostname;
}
