export function safeRedditUrl(raw?: string): string | undefined {
	if (!raw || !URL.canParse(raw)) return undefined;
	const { origin, pathname } = new URL(raw);
	if (origin === "https://i.redd.it")
		return (
			origin +
			(/^\/[\w-]{1,32}\.(?:png|jpe?g|webp)$/i.test(pathname) ? pathname : "/")
		);
	if (origin !== "https://www.reddit.com") return undefined;
	return (
		origin +
		(/^\/(?:login|r\/whatthefrockk(?:\/new)?)\/?$/i.test(pathname)
			? pathname
			: "/")
	);
}
