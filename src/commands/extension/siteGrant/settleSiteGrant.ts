export type SiteGrantOutcome = "allowed" | "denied" | "timeout" | "unopened";

type Waiter = {
	windowId?: number;
	settle: (outcome: SiteGrantOutcome) => void;
};

const waiters = new Map<string, Waiter>();

export function addSiteGrantWaiter(id: string): Promise<SiteGrantOutcome> {
	return new Promise((settle) => waiters.set(id, { settle }));
}

export function setSiteGrantWindow(id: string, windowId: number): void {
	const waiter = waiters.get(id);
	if (waiter) waiter.windowId = windowId;
}

export function settleSiteGrant(id: string, outcome: SiteGrantOutcome): void {
	const waiter = waiters.get(id);
	if (!waiter) return;
	waiters.delete(id);
	waiter.settle(outcome);
}

export function settleClosedGrantWindow(windowId: number): void {
	for (const [id, waiter] of waiters)
		if (waiter.windowId === windowId) settleSiteGrant(id, "denied");
}
