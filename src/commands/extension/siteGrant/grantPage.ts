import { extensionRuntime } from "../sendToAssist/extensionRuntime";
import { recordGrant } from "./recordGrant";
import { siteOrigin } from "./siteOrigin";
import { sitePermissions } from "./sitePermissions";
import {
	SCREENSHOT_ORIGIN,
	SITE_GRANT_TYPE,
	type SiteGrantMessage,
} from "./types";
import { keepBackgroundAwake } from "./keepBackgroundAwake";
import { showGrantSubject } from "./showGrantSubject";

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
	keepBackgroundAwake();
	const screenshots = params.get("for") === "screenshots";
	showGrantSubject(root, domain, screenshots, params.get("tab"));
	allow.addEventListener("click", () => {
		const request = sitePermissions()?.request({
			origins: [screenshots ? SCREENSHOT_ORIGIN : siteOrigin(domain)],
		});
		void (request ?? Promise.resolve(false))
			.catch(() => false)
			.then(async (allowed) => {
				if (allowed)
					await recordGrant({
						domain,
						subject: screenshots ? "screenshots" : "site",
					});
				await answer(id, allowed);
			});
	});
	deny.addEventListener("click", () => void answer(id, false));
}

if (typeof document !== "undefined") grantPage();
