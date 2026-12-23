import type { WindowTilerParts } from "./types";

export function noteUse(
	tracked: WindowTilerParts["tracked"],
	owner: string,
	usedAt: number,
): void {
	const windows = tracked.load();
	if (!windows.some((entry) => entry.owner === owner)) return;
	tracked.save(
		windows.map((entry) =>
			entry.owner === owner ? { ...entry, usedAt } : entry,
		),
	);
}
