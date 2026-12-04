const REPLY_TIMEOUT_MS = 30_000;

export function createReplyRegistry<T>(prefix: string, timedOut: T) {
	const pending = new Map<string, (value: T) => void>();
	let counter = 0;
	const registry = {
		await: (): { requestId: string; reply: Promise<T> } => {
			const requestId = `${prefix}-${Date.now()}-${++counter}`;
			const reply = new Promise<T>((resolve) => {
				const timer = setTimeout(
					() => registry.settle(requestId, timedOut),
					REPLY_TIMEOUT_MS,
				);
				pending.set(requestId, (value) => {
					clearTimeout(timer);
					resolve(value);
				});
			});
			return { requestId, reply };
		},
		settle: (requestId: unknown, value: T): void => {
			if (typeof requestId !== "string") return;
			const resolve = pending.get(requestId);
			pending.delete(requestId);
			resolve?.(value);
		},
	};
	return registry;
}
