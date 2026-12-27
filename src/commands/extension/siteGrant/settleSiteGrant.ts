export type SiteGrantOutcome =
	| "allowed"
	| "denied"
	| "timeout"
	| "unopened"
	| "closed"
	| "tab-closed";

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

/** Takes the decision from every other answer; undefined once another has it. */
export function claimSiteGrant(id: string): Waiter["settle"] | undefined {
	const waiter = waiters.get(id);
	waiters.delete(id);
	return waiter?.settle;
}

export function settleSiteGrant(id: string, outcome: SiteGrantOutcome): void {
	claimSiteGrant(id)?.(outcome);
}

export function settleClosedGrantWindow(windowId: number): void {
	for (const [id, waiter] of waiters)
		if (waiter.windowId === windowId) settleSiteGrant(id, "denied");
}
