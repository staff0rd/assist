const FIRST_RETRY_MS = 250;
const FAST_RETRY_MS = 400;
const SLOW_RETRY_MS = 5_000;
const FAST_FOR_MS = 30_000;

/** Times the attempts to reconnect the browser link after it drops. */
export function createLinkRetry(retry: () => void) {
	let downSince: number | undefined;
	let timer: ReturnType<typeof setTimeout> | undefined;

	const waitMs = () =>
		downSince === undefined || Date.now() - downSince < FAST_FOR_MS
			? FAST_RETRY_MS
			: SLOW_RETRY_MS;

	return {
		/** How long an attempt may look for the server, so that with the wait after it fast attempts start well within a second of each other. */
		probeMs: waitMs,
		connected(): void {
			downSince = undefined;
			clearTimeout(timer);
		},
		schedule(): void {
			const delay = downSince === undefined ? FIRST_RETRY_MS : waitMs();
			downSince ??= Date.now();
			clearTimeout(timer);
			timer = setTimeout(retry, delay);
		},
	};
}
