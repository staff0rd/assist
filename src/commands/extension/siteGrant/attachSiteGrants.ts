import { grantedDomains } from "./grantedDomains";
import { setSiteGrantDate, siteGrantDates } from "./siteGrantDates";
import { siteOrigin } from "./siteOrigin";
import { type SitePermissions, sitePermissions } from "./sitePermissions";

function allowedOn(time: number | undefined): string {
	if (time === undefined) return "";
	const date = new Date(time).toLocaleDateString(undefined, {
		day: "numeric",
		month: "short",
	});
	return `Allowed ${date}`;
}

function siteItem(
	domain: string,
	time: number | undefined,
	remove: () => void,
): HTMLLIElement {
	const item = document.createElement("li");
	const name = document.createElement("code");
	name.textContent = domain;
	const when = document.createElement("span");
	when.textContent = allowedOn(time);
	const button = document.createElement("button");
	button.type = "button";
	button.textContent = "Remove";
	button.setAttribute("aria-label", `Remove ${domain}`);
	button.addEventListener("click", remove);
	item.append(name, when, button);
	return item;
}

async function renderSites(
	permissions: SitePermissions,
	list: HTMLElement,
	empty: HTMLElement,
): Promise<void> {
	const [all, dates] = await Promise.all([
		permissions.getAll(),
		siteGrantDates(),
	]);
	const domains = grantedDomains(all.origins ?? []).sort();
	const rerender = () => renderSites(permissions, list, empty);
	list.replaceChildren(
		...domains.map((domain) =>
			siteItem(domain, dates[domain], async () => {
				await permissions.remove({ origins: [siteOrigin(domain)] });
				await setSiteGrantDate(domain, undefined);
				await rerender();
			}),
		),
	);
	empty.hidden = domains.length > 0;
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
