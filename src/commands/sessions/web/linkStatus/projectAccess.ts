const RETRY_AFTER_MS = 5 * 60_000;
let refusedAt: number | undefined;

export const projectAccess = {
	isRefused(): boolean {
		return refusedAt !== undefined && Date.now() - refusedAt < RETRY_AFTER_MS;
	},
	refuse(): void {
		refusedAt = Date.now();
	},
	clear(): void {
		refusedAt = undefined;
	},
};
