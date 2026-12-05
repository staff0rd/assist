export type PullStore = ReturnType<typeof createPullStore>;

export function createPullStore() {
	let pull = 0;
	const listeners = new Set<() => void>();
	return {
		get: () => pull,
		set: (px: number) => {
			pull = px;
			for (const listener of listeners) listener();
		},
		subscribe: (listener: () => void) => {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
	};
}
