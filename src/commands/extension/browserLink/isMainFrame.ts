export function isMainFrame(): boolean {
	if (typeof document === "undefined") return true;
	// why: a Firefox content script's globalThis is its sandbox, not the page's window
	const page = document.defaultView;
	return page === page?.top;
}
