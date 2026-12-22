import { grantItem } from "./grantItem";

export function siteItem(
	domain: string,
	time: number | undefined,
	remove: () => void,
): HTMLLIElement {
	return grantItem({
		name: domain,
		detail: allowedOn(time),
		action: "Remove",
		actionLabel: `Remove ${domain}`,
		onAction: remove,
	});
}

function allowedOn(time: number | undefined): string {
	if (time === undefined) return "";
	const date = new Date(time).toLocaleDateString(undefined, {
		day: "numeric",
		month: "short",
	});
	return `Allowed ${date}`;
}
