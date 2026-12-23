let usedAt: number | undefined;
let lastUsed = false;

/** Whether the daemon counts this dashboard as the one the user used last. */
export const dashboardUse = {
	isLastUsed: () => lastUsed,
	markUsed(now = Date.now()): void {
		usedAt = now;
		lastUsed = true;
	},
	supersede(): void {
		lastUsed = false;
	},
	/** Tells a daemon that has just been connected to how recently this dashboard was used. */
	openedMessage(now = Date.now()): object {
		lastUsed = false;
		if (usedAt === undefined && document.hasFocus()) usedAt = now;
		return {
			type: "dashboard-opened",
			...(usedAt !== undefined && { usedMsAgo: now - usedAt }),
		};
	},
};
