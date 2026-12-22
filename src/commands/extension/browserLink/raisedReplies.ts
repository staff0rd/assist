const waiting = new Map<string, (raised: boolean) => void>();

export const raisedReplies = {
	wait(id: string, timeoutMs: number): Promise<boolean> {
		return new Promise((resolve) => {
			const done = (raised: boolean) => {
				clearTimeout(timer);
				waiting.delete(id);
				resolve(raised);
			};
			const timer = setTimeout(() => done(false), timeoutMs);
			waiting.set(id, done);
		});
	},
	settle(id: string, raised: boolean): void {
		waiting.get(id)?.(raised);
	},
};
