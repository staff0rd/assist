const WAIT_FOR_OTHERS_MS = 15_000;
const POLL_MS = 50;

const working = new Map<number, number>();
const reserved = new Map<number, Promise<unknown>>();

const pause = (ms: number) =>
	new Promise<void>((resolve) => setTimeout(resolve, ms));

async function othersToFinish(tabId: number): Promise<void> {
	const deadline = Date.now() + WAIT_FOR_OTHERS_MS;
	while (working.has(tabId)) {
		if (Date.now() >= deadline)
			throw new Error(
				"another assist command is still using that page, so nothing was filled; try again once it has finished",
			);
		await pause(POLL_MS);
	}
}

/** Keeps commands off a tab while a sign-in is filled and submitted there, as they could read the details. */
export const tabTurns = {
	/** Runs beside other commands on the tab, once no sign-in is using it. */
	async shared<T>(tabId: number, work: () => Promise<T>): Promise<T> {
		while (reserved.has(tabId))
			await reserved.get(tabId)?.catch(() => undefined);
		working.set(tabId, (working.get(tabId) ?? 0) + 1);
		try {
			return await work();
		} finally {
			const left = (working.get(tabId) ?? 1) - 1;
			if (left > 0) working.set(tabId, left);
			else working.delete(tabId);
		}
	},
	/** Runs with no other command on the tab: later ones wait, and it waits for those already running. */
	async alone<T>(tabId: number, work: () => Promise<T>): Promise<T> {
		if (reserved.has(tabId))
			throw new Error("another sign-in is being submitted on that page");
		const turn = othersToFinish(tabId)
			.then(work)
			.finally(() => reserved.delete(tabId));
		reserved.set(tabId, turn);
		return turn;
	},
};
