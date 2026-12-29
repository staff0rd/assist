import { type BrowserTarget, requestBrowser } from "../requestBrowser";
import { frameHost } from "./frameHost";

type SigninPlace = {
	host: string;
	embedded: boolean;
	loginItemId?: string;
	/** Whether the extension can be sent sign-in details from the preview pane. */
	takesForm: boolean;
};

/** The host of the tab's page, or of the page embedded at `frame`, and the 1Password item of the login the tab was opened as. */
export async function signinPlace(
	options: BrowserTarget & { url?: string; frame?: string; doing: string },
): Promise<SigninPlace> {
	const reply = await requestBrowser(options, {
		op: "status",
		url: options.url,
	});
	if (!reply.ok) throw new Error(reply.error);
	if (reply.result.noWindow)
		throw new Error(
			"this session has no browser window yet; open the sign-in page with `assist browser navigate <url>` first",
		);
	const loginItemId = reply.result.login?.itemId;
	const takesForm = reply.result.signinForm === true;
	if (options.frame)
		return {
			host: await frameHost(options, options.frame),
			embedded: true,
			loginItemId,
			takesForm,
		};
	const { protocol, hostname } = new URL(reply.result.tabUrl || "about:blank");
	if (!/^https?:$/.test(protocol) || !hostname)
		throw new Error(
			`the tab is not on a website (${reply.result.tabUrl || "no URL"}); open the sign-in page first`,
		);
	return { host: hostname, embedded: false, loginItemId, takesForm };
}
