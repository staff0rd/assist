import { extensionRuntime } from "../sendToAssist/extensionRuntime";
import { setSiteGrantDate } from "./siteGrantDates";
import { siteOrigin } from "./siteOrigin";
import { sitePermissions } from "./sitePermissions";
import {
	SCREENSHOT_ORIGIN,
	SITE_GRANT_TYPE,
	type SiteGrantMessage,
} from "./types";

async function answer(id: string, allowed: boolean): Promise<void> {
	const message: SiteGrantMessage = { type: SITE_GRANT_TYPE, id, allowed };
	await extensionRuntime()
		?.sendMessage(message)
		.catch(() => undefined);
	window.close();
}

export function grantPage(root: Document = document): void {
	const params = new URLSearchParams(root.location?.search ?? "");
	const domain = params.get("domain");
	const id = params.get("id");
	const allow = root.querySelector<HTMLButtonElement>("[data-allow]");
	const deny = root.querySelector<HTMLButtonElement>("[data-deny]");
	if (!domain || !id || !allow || !deny) return;
	const screenshots = params.get("for") === "screenshots";
	root.title = screenshots
		? "Let assist take screenshots?"
		: `Let assist act on ${domain}?`;
	for (const element of root.querySelectorAll("[data-domain]"))
		element.textContent = domain;
	for (const element of root.querySelectorAll<HTMLElement>("[data-for]"))
		element.hidden =
			element.dataset.for !== (screenshots ? "screenshots" : "site");
	allow.addEventListener("click", () => {
		const request = sitePermissions()?.request({
			origins: [screenshots ? SCREENSHOT_ORIGIN : siteOrigin(domain)],
		});
		void (request ?? Promise.resolve(false))
			.catch(() => false)
			.then(async (allowed) => {
				if (allowed && !screenshots) await setSiteGrantDate(domain, Date.now());
				await answer(id, allowed);
			});
	});
	deny.addEventListener("click", () => void answer(id, false));
}

if (typeof document !== "undefined") grantPage();
