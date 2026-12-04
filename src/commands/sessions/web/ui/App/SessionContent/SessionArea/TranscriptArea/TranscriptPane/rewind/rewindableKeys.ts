import type { groupToolRuns } from "../groupToolRuns";

type Item = ReturnType<typeof groupToolRuns>[number];

export function rewindableKeys(items: Item[]): Map<string, string> {
	const keys = new Map<string, string>();
	let seenUser = false;
	for (const item of items) {
		if (item.kind !== "message" || item.message.role !== "user") continue;
		const { key, rewindTo } = item.message;
		if (seenUser && rewindTo) keys.set(key, rewindTo);
		seenUser = true;
	}
	return keys;
}
