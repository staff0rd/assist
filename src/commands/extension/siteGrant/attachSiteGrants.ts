import { allowedDomains } from "./allowedDomains";
import { manifestOrigins } from "./manifestOrigins";
import { setSiteGrantDate, siteGrantDates } from "./siteGrantDates";
import { siteOrigin } from "./siteOrigin";
import { type SitePermissions, sitePermissions } from "./sitePermissions";
import { SCREENSHOT_ORIGIN } from "./types";
import { siteItem } from "./siteItem";

const SCREENSHOTS_LABEL = "screenshots on any granted site";

async function renderSites(
	permissions: SitePermissions,
	list: HTMLElement,
	empty: HTMLElement,
): Promise<void> {
	const [all, dates] = await Promise.all([
		permissions.getAll(),
		siteGrantDates(),
	]);
	const declared = manifestOrigins();
	const origins = [...new Set(all.origins)].filter(
		(origin) => !declared.has(origin),
	);
	const domains = allowedDomains(origins, Object.keys(dates)).sort();
	const rerender = () => renderSites(permissions, list, empty);
	const items = domains.map((domain) =>
		siteItem(domain, dates[domain], async () => {
			await setSiteGrantDate(domain, undefined);
			await permissions.remove({ origins: [siteOrigin(domain)] });
			await rerender();
		}),
	);
	if (origins.includes(SCREENSHOT_ORIGIN))
		items.push(
			siteItem(SCREENSHOTS_LABEL, undefined, async () => {
				await permissions.remove({ origins: [SCREENSHOT_ORIGIN] });
				await rerender();
			}),
		);
	list.replaceChildren(...items);
	empty.hidden = items.length > 0;
}

export async function attachSiteGrants(
	root: ParentNode = document,
): Promise<void> {
	const list = root.querySelector<HTMLElement>("[data-sites]");
	const empty = root.querySelector<HTMLElement>("[data-sites-empty]");
	const permissions = sitePermissions();
	if (!list || !empty || !permissions) return;
	const render = () => void renderSites(permissions, list, empty);
	permissions.onAdded?.addListener(render);
	permissions.onRemoved?.addListener(render);
	await renderSites(permissions, list, empty);
}
