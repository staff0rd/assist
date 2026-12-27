/** Skips work that is asked for while earlier work is still going. */
export function oneAtATime() {
	let busy = false;
	return async (work: () => Promise<void>): Promise<void> => {
		if (busy) return;
		busy = true;
		await work().finally(() => {
			busy = false;
		});
	};
}
