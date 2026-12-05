import { readFileSync } from "node:fs";
import { collectManualChecks } from "./collectManualChecks";
import { type BacklogItem, backlogItemSchema } from "./types";

type LegacyPhase = { manualChecks?: string[] };
type LegacyItem = { plan?: LegacyPhase[]; manualChecks?: string[] };

/** why: older exports kept manual checks on each phase; they now live on the item. */
function liftPhaseChecks(raw: LegacyItem): LegacyItem {
	if (!raw.plan?.some((p) => p.manualChecks)) return raw;
	return {
		...raw,
		manualChecks: collectManualChecks(raw.plan, raw.manualChecks),
		plan: raw.plan.map(({ manualChecks: _, ...phase }) => phase),
	};
}

/**
 * Parse a line-delimited JSON backlog export (`.assist/backlog.jsonl`) into
 * validated items. Each non-empty line is one item; malformed lines throw.
 */
export function parseBacklogJsonl(path: string): BacklogItem[] {
	const content = readFileSync(path, "utf8").trim();
	if (content.length === 0) return [];
	return content
		.split("\n")
		.map((line) => line.trim())
		.filter(Boolean)
		.map((line) => backlogItemSchema.parse(liftPhaseChecks(JSON.parse(line))));
}
