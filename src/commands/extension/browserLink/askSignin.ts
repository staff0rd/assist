import type { browserApi } from "./browserApi";
import { createSigninPrompt } from "./createSigninPrompt";
import { findTab } from "./findTab";
import type { RequestHooks } from "./RequestHooks";
import { reportPrompt } from "./reportPrompt";
import { signinInPage } from "./signinInPage";
import type { BrowserReply } from "./types";
import { watchTabClose } from "./watchTabClose";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const NO_FIELDS =
	"found no visible username, email, password or one-time code field on the page; open its sign-in form first";

/** Waits for the user to send the page's sign-in details from the preview pane, or to decline. */
export async function askSignin(
	api: Api,
	tab: { id: number; url: string },
	hooks: RequestHooks,
): Promise<BrowserReply<"signin-form">> {
	const page = await signinInPage(api, tab.id, { step: "look" });
	if (!page?.fields.length)
		return { ok: false, tabUrl: tab.url, error: NO_FIELDS };
	const { host, fields } = page;
	const title = (await findTab(api, tab.id).catch(() => undefined))?.title;
	const { settled, fail, answer, submit } = createSigninPrompt(
		api,
		tab.id,
		page,
	);
	const unwatch = watchTabClose(api, tab.id, () =>
		fail(`the tab closed before the sign-in to ${host} finished`),
	);
	const prompt = {
		wants: `sign in to ${host}`,
		ask: { domain: host, tab: title, remote: true, signin: { host, fields } },
		locate: () => ({ tabId: tab.id }),
		answer,
		submit,
	};
	return reportPrompt(hooks, prompt, () => settled).finally(unwatch);
}
