export function createLinkWaiters() {
	const waiters = new Set<() => void>();
	return {
		/** Resolves to the first link `pick` returns as browsers connect. */
		wait<T>(
			pick: () => T | undefined,
			timeoutMs: number,
			onTimeout: () => Promise<Error>,
		): Promise<T> {
			return new Promise((resolve, reject) => {
				const stop = () => {
					clearTimeout(timer);
					waiters.delete(onLink);
				};
				const onLink = () => {
					try {
						const link = pick();
						if (link === undefined) return;
						stop();
						resolve(link);
					} catch (error) {
						stop();
						reject(error);
					}
				};
				const timer = setTimeout(async () => {
					stop();
					reject(await onTimeout());
				}, timeoutMs);
				waiters.add(onLink);
			});
		},
		notify(): void {
			for (const waiter of waiters) waiter();
		},
	};
}
