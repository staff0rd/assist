export function revealChange(change: HTMLElement): void {
	let details = change.closest("details");
	while (details) {
		details.open = true;
		details = details.parentElement?.closest("details") ?? null;
	}
	change.scrollIntoView({ block: "nearest" });
}
