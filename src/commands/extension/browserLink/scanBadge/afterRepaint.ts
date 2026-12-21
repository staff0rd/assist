const REPAINT_TIMEOUT_MS = 100;

export function afterRepaint(): Promise<void> {
	return new Promise((resolve) => {
		const timer = setTimeout(resolve, REPAINT_TIMEOUT_MS);
		requestAnimationFrame(() =>
			requestAnimationFrame(() => {
				clearTimeout(timer);
				resolve();
			}),
		);
	});
}
