const WAIT_FOR_OTHERS_MS = 15_000;
const POLL_MS = 50;

const working = new Map<number, number>();
const reserved = new Map<number, Promise<unknown>>();

const pause = (ms: number) =>
	new Promise<void>((resolve) => setTimeout(resolve, ms));

function leave(tabId: number): void {
	const left = (working.get(tabId) ?? 1) - 1;
	if (left > 0) working.set(tabId, left);
	else working.delete(tabId);
}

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
	/** Runs beside other commands on the tab or tabs, once no sign-in is using any of them. */
	async shared<T>(tabs: number | number[], work: () => Promise<T>): Promise<T> {
		const tabIds = [tabs].flat();
		while (tabIds.some((id) => reserved.has(id)))
			await Promise.allSettled(tabIds.map((id) => reserved.get(id)));
		for (const id of tabIds) working.set(id, (working.get(id) ?? 0) + 1);
		try {
			return await work();
		} finally {
			for (const id of tabIds) leave(id);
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
