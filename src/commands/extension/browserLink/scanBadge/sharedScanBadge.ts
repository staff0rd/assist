import { createScanBadge } from "./createScanBadge";

const SCOPE_KEY = "__assistScanBadge";

export function sharedScanBadge(): ReturnType<typeof createScanBadge> {
	const scope = globalThis as Record<string, unknown>;
	scope[SCOPE_KEY] ??= createScanBadge();
	return scope[SCOPE_KEY] as ReturnType<typeof createScanBadge>;
}
