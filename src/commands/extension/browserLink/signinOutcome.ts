import { tabGrantDecision } from "../siteGrant/tabGrantDecision";
import type { browserApi } from "./browserApi";
import { findTab } from "./findTab";
import { signinInPage } from "./signinInPage";
import { signinVerdict } from "./signinVerdict";
import type { SigninField, SigninOutcome } from "./types";
import { withinMs } from "./withinMs";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const POLL_MS = 500;
const DECIDE_WITHIN_MS = 15_000;
const LOOK_TIMEOUT_MS = 3_000;
// why: a page can show no form for a moment, between the login and what follows it
const STEADY_LOOKS = 3;

const pause = (ms: number) =>
	new Promise<void>((resolve) => setTimeout(resolve, ms));

async function lookAt(
	api: Api,
	tabId: number,
	sent: SigninField[],
): Promise<SigninOutcome | undefined> {
	const tab = await findTab(api, tabId);
	if (!tab)
		throw new Error("the tab closed before the site answered the sign-in");
	const { kind } = await tabGrantDecision(api, tab.url);
	if (kind === "ask" || kind === "unsupported")
		return { outcome: "moved", to: new URL(tab.url ?? "about:blank").hostname };
	const looking = signinInPage(api, tabId, { step: "look" });
	const page = await withinMs(looking, LOOK_TIMEOUT_MS).catch(() => undefined);
	return page && signinVerdict(sent, page.fields);
}

/** Watches the page after the form was sent until it settles on what became of the sign-in. */
export async function signinOutcome(
	api: Api,
	tabId: number,
	sent: SigninField[],
): Promise<SigninOutcome> {
	const deadline = Date.now() + DECIDE_WITHIN_MS;
	let last: SigninOutcome | undefined;
	let looks = 0;
	while (Date.now() < deadline) {
		await pause(POLL_MS);
		const now = await lookAt(api, tabId, sent);
		looks = JSON.stringify(now) === JSON.stringify(last) ? looks + 1 : 1;
		last = now;
		if (now && looks >= STEADY_LOOKS) return now;
	}
	return last ?? { outcome: "refused" };
}
