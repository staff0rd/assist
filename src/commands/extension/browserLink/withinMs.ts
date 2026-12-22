export function withinMs<T>(work: Promise<T>, ms: number): Promise<T> {
	return new Promise((resolve, reject) => {
		const timer = setTimeout(
			() => reject(new Error(`no answer within ${ms / 1000}s`)),
			ms,
		);
		void work.then(resolve, reject).finally(() => clearTimeout(timer));
	});
}
