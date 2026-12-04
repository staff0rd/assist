import { readFileSync } from "node:fs";
import type { HarnessKind } from "../../../shared/harnesses";
import type { RateLimits } from "../../../shared/RateLimits";

export function readObservedLimits(path: string): Map<HarnessKind, RateLimits> {
	try {
		const saved: unknown = JSON.parse(readFileSync(path, "utf8"));
		if (saved && typeof saved === "object" && !Array.isArray(saved))
			return new Map(
				Object.entries(saved).filter(
					(entry): entry is [HarnessKind, RateLimits] =>
						!!entry[1] && typeof entry[1] === "object",
				),
			);
	} catch {}
	return new Map();
}
