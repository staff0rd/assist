import type { browserApi } from "./browserApi";
import { findTab } from "./findTab";
import { signinInPage } from "./signinInPage";
import { signinWhereabouts } from "./signinWhereabouts";
import type { SigninPage, SigninTarget } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

type Site = { origin: string; hostname: string };

async function tabSite(api: Api, tabId: number): Promise<Site> {
	const tab = await findTab(api, tabId);
	if (!tab) throw new Error("the tab closed, so nothing was filled");
	return new URL(tab.url || "about:blank");
}

async function frameSite(api: Api, target: SigninTarget): Promise<Site> {
	const where = await signinWhereabouts(api, target);
	if (where.at === "moved") return { origin: "", hostname: where.to };
	const page =
		where.at === "page"
			? await signinInPage(api, target, { step: "look" })
			: undefined;
	if (!page)
		throw new Error("the embedded page is gone, so nothing was filled");
	return { origin: page.origin, hostname: page.host };
}

/** Throws, saying where the page is now, unless it is still on the site the user was shown. */
export async function requireStillOn(
	api: Api,
	target: SigninTarget,
	{ origin, host }: Pick<SigninPage, "origin" | "host">,
): Promise<void> {
	const embedded = target.frameId !== undefined;
	const now = embedded
		? await frameSite(api, target)
		: await tabSite(api, target.tabId);
	if (now.origin === origin) return;
	throw new Error(
		`the ${embedded ? "embedded page" : "tab"} is no longer on ${host}${now.hostname ? ` (it is on ${now.hostname})` : ""}, so nothing was filled`,
	);
}
