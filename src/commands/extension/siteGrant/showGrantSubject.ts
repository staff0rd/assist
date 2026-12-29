export function showGrantSubject(
	root: Document,
	domain: string,
	tabTitle: string | null,
): void {
	root.title = `Let assist act on ${domain}?`;
	for (const element of root.querySelectorAll("[data-domain]"))
		element.textContent = domain;
	const tab = root.querySelector<HTMLElement>("[data-tab]");
	if (tab && tabTitle) {
		tab.textContent = `Tab: ${tabTitle}`;
		tab.title = tabTitle;
		tab.hidden = false;
	}
}
