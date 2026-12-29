import type { browserApi } from "./browserApi";
import { createSigninPrompt } from "./createSigninPrompt";
import { findTab } from "./findTab";
import type { RequestHooks } from "./RequestHooks";
import { reportPrompt } from "./reportPrompt";
import { signinInPage } from "./signinInPage";
import { signinTarget } from "./signinTarget";
import type {
	BrowserReply,
	BrowserRequest,
	SigninAsk,
	SigninFormRequest,
} from "./types";
import { watchTabClose } from "./watchTabClose";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const NO_FIELDS =
	"found no visible username, email, password or one-time code field on the page; open its sign-in form first, or name the fields with --username-ref/--password-ref/--code-ref";

/** Waits for the user to sign in from the preview pane, asking again for each thing the site wants, or to decline. */
export async function askSignin(
	api: Api,
	tab: { id: number; url: string },
	request: BrowserRequest & SigninFormRequest,
	hooks: RequestHooks,
): Promise<BrowserReply<"signin-form">> {
	const target = await signinTarget(api, tab.id, request, hooks);
	const { usernameRef, passwordRef, codeRef } = request;
	const refs = { usernameRef, passwordRef, codeRef };
	const page = await signinInPage(api, target, { step: "start", ...refs });
	if (!page?.fields.length)
		return { ok: false, tabUrl: tab.url, error: NO_FIELDS };

	const title = (await findTab(api, tab.id).catch(() => undefined))?.title;
	const waitingFor = (signin: SigninAsk) => ({
		wants: `sign in to ${signin.host}`,
		ask: { domain: signin.host, tab: title, remote: true, signin },
	});
	const { settled, fail, ask, answer, submit } = createSigninPrompt(
		api,
		target,
		page,
		(next) => hooks.onGrant?.({ state: "waiting", ...waitingFor(next) }),
	);
	const unwatch = watchTabClose(api, tab.id, () =>
		fail(`the tab closed before the sign-in to ${page.host} finished`),
	);
	const locate = () => ({ tabId: tab.id });
	const prompt = { ...waitingFor(ask), locate, answer, submit };
	return reportPrompt(hooks, prompt, () => settled).finally(unwatch);
}
