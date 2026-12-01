const HISTORY_STEPS = new Set(["back", "forward"]);

export function navigateTarget(raw: string): string | undefined {
	const to = raw.trim();
	if (HISTORY_STEPS.has(to)) return to;
	const withScheme = /^[a-z][a-z\d+.-]*:/i.test(to) ? to : `https://${to}`;
	try {
		const url = new URL(withScheme);
		return url.protocol === "http:" || url.protocol === "https:"
			? url.href
			: undefined;
	} catch {
		return undefined;
	}
}
