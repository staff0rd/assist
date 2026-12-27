import { allowedDomains } from "./allowedDomains";
import { manifestOrigins } from "./manifestOrigins";
import { recordedSites } from "./recordedSites";
import { setSiteGrantDate } from "./siteGrantDates";
import { siteOrigin } from "./siteOrigin";
import { type SitePermissions, sitePermissions } from "./sitePermissions";
import { siteItem } from "./siteItem";

async function renderSites(
	permissions: SitePermissions,
	list: HTMLElement,
	empty: HTMLElement,
): Promise<void> {
	const all = await permissions.getAll();
	const dates = await recordedSites(all.origins);
	const declared = manifestOrigins();
	const domains = allowedDomains(all.origins ?? [], Object.keys(dates))
		.filter((domain) => !declared.has(siteOrigin(domain)))
		.sort();
	const rerender = () => renderSites(permissions, list, empty);
	const items = domains.map((domain) =>
		siteItem(domain, dates[domain], async () => {
			await setSiteGrantDate(domain, undefined);
			// why: Firefox refuses for an extension installed by policy, and assist's record alone decides
			await permissions
				.remove({ origins: [siteOrigin(domain)] })
				.catch(() => false);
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
