import { writeFileSync } from "node:fs";
import type { HarnessKind } from "../../../shared/harnesses";
import type { RateLimits } from "../../../shared/RateLimits";
import { daemonLog } from "./daemonLog";

export function writeObservedLimits(
	path: string,
	byAccount: Map<HarnessKind, RateLimits>,
): void {
	try {
		writeFileSync(path, JSON.stringify(Object.fromEntries(byAccount)));
	} catch (error) {
		daemonLog(
			`observed limits not saved: ${error instanceof Error ? error.message : String(error)}`,
		);
	}
}
