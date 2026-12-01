export function showGrantSubject(
	root: Document,
	domain: string,
	screenshots: boolean,
): void {
	root.title = screenshots
		? "Let assist take screenshots?"
		: `Let assist act on ${domain}?`;
	for (const element of root.querySelectorAll("[data-domain]"))
		element.textContent = domain;
	for (const element of root.querySelectorAll<HTMLElement>("[data-for]"))
		element.hidden =
			element.dataset.for !== (screenshots ? "screenshots" : "site");
}
