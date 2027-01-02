import type { OpAccount } from "./listOpAccounts";

export type LoginItem = {
	id: string;
	title: string;
	vault: string;
	urls: string[];
	/** The account it is in, when there are several. */
	account?: OpAccount;
};

/** The host a 1Password website URL is for, without `www.`; a URL saved without a scheme counts as https. */
export function websiteHost(href: string): string | undefined {
	const withScheme = /^[a-z][a-z\d+.-]*:\/\//i.test(href)
		? href
		: `https://${href}`;
	try {
		const host = new URL(withScheme).hostname.toLowerCase();
		return host.includes(".") ? host.replace(/^www\./, "") : undefined;
	} catch {
		return undefined;
	}
}

/** Whether a tab on `tabHost` is on the item website's host or one of its subdomains. */
export function hostMatches(tabHost: string, href: string): boolean {
	const site = websiteHost(href);
	const tab = tabHost.toLowerCase();
	return site !== undefined && (tab === site || tab.endsWith(`.${site}`));
}

/** The name a site goes by, such as `jbhifi` for www.jbhifi.com.au, to suggest items that are near misses. */
export function siteName(host: string): string {
	const labels = host
		.toLowerCase()
		.replace(/^www\./, "")
		.split(".");
	while (labels.length > 1 && labels[labels.length - 1].length <= 3)
		labels.pop();
	return labels[labels.length - 1];
}

export function matchLoginItems(items: LoginItem[], tabHost: string) {
	const matches = items.filter((item) =>
		item.urls.some((href) => hostMatches(tabHost, href)),
	);
	if (matches.length > 0) return { matches, nearMisses: [] };
	const name = siteName(tabHost);
	const nearMisses = items.filter((item) =>
		[item.title, ...item.urls].some((text) =>
			text.toLowerCase().includes(name),
		),
	);
	return { matches, nearMisses };
}
