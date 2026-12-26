import { type BrowserTarget, requestBrowser } from "../requestBrowser";

/** Whether the tab a command would act on was opened as a login. */
export async function tabHasLogin(
	options: BrowserTarget & { url?: string },
): Promise<boolean> {
	const reply = await requestBrowser(options, {
		op: "status",
		url: options.url,
	});
	if (!reply.ok) throw new Error(reply.error);
	return reply.result.login !== undefined;
}
