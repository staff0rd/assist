import { type LoginItem, matchLoginItems } from "./matchLoginItems";

const MAX_LISTED = 15;

function listItems(items: LoginItem[]): string[] {
	const lines = items
		.slice(0, MAX_LISTED)
		.map(
			({ id, title, vault, urls, account }) =>
				`  ${title} (${account ? `${account.name}, ` : ""}vault ${vault}, id ${id})${urls.length ? ` ${urls.join(", ")}` : ""}`,
		);
	if (items.length > MAX_LISTED)
		lines.push(`  … ${items.length - MAX_LISTED} more`);
	return lines;
}

/** The one Login item whose website is on the tab's host (the one with `preferredId` when several are), or an error listing the candidates to pick from with --item. `searched` names the accounts they are from, when there are several. */
export function pickLoginItem(
	items: LoginItem[],
	tabHost: string,
	preferredId?: string,
	searched: string[] = [],
): LoginItem {
	const { matches, nearMisses } = matchLoginItems(items, tabHost);
	const preferred = matches.find(({ id }) => id === preferredId);
	if (preferred) return preferred;
	if (matches.length === 1) return matches[0];
	if (matches.length > 1)
		throw new Error(
			[
				`${matches.length} 1Password Login items have a website on ${tabHost}; pass --item <name-or-id> to pick one:`,
				...listItems(matches),
			].join("\n"),
		);
	const lead = `no 1Password Login item ${searched.length ? `in ${searched.join(" or ")} ` : ""}has a website on ${tabHost}; add the site's URL to its item in 1Password, or pass --item <name-or-id>`;
	if (nearMisses.length === 0) throw new Error(lead);
	throw new Error(
		[`${lead}. Items that may be it:`, ...listItems(nearMisses)].join("\n"),
	);
}
