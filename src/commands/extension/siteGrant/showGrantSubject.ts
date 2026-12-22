export function showGrantSubject(
	root: Document,
	domain: string,
	screenshots: boolean,
	tabTitle: string | null,
): void {
	root.title = screenshots
		? "Let assist take screenshots?"
		: `Let assist act on ${domain}?`;
	for (const element of root.querySelectorAll("[data-domain]"))
		element.textContent = domain;
	const tab = root.querySelector<HTMLElement>("[data-tab]");
	if (tab && tabTitle) {
		tab.textContent = `Tab: ${tabTitle}`;
		tab.title = tabTitle;
		tab.hidden = false;
	}
	for (const element of root.querySelectorAll<HTMLElement>("[data-for]"))
		element.hidden =
			element.dataset.for !== (screenshots ? "screenshots" : "site");
}
