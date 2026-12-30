import { readFileSync } from "node:fs";

const CAPABILITY_SID = /^S-1-5-21(-\d+){4}$/;

/** The capability SIDs Codex has recorded in its cap_sid file, which maps modes and writable roots to them. */
export function codexCapabilitySids(path: string): string[] {
	try {
		const sids = new Set<string>();
		collectSids(JSON.parse(readFileSync(path, "utf8")), sids);
		return [...sids].sort();
	} catch {
		return [];
	}
}

function collectSids(value: unknown, sids: Set<string>): void {
	if (typeof value === "string") {
		if (CAPABILITY_SID.test(value)) sids.add(value);
	} else if (value && typeof value === "object") {
		for (const child of Object.values(value)) collectSids(child, sids);
	}
}
