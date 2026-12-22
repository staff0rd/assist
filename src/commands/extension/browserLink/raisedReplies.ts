const waiting = new Map<string, () => void>();

export const raisedReplies = {
	wait(id: string, timeoutMs: number): Promise<void> {
		return new Promise((resolve) => {
			const done = () => {
				clearTimeout(timer);
				waiting.delete(id);
				resolve();
			};
			const timer = setTimeout(done, timeoutMs);
			waiting.set(id, done);
		});
	},
	settle(id: string): void {
		waiting.get(id)?.();
	},
};
