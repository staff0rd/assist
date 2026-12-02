import type { HarnessKind } from "../harnesses";
import { resolveHarness } from "./harnessLabel";
import { harnessUsageAccounts } from "./harnessUsageAccounts";

/** The harness whose limits this harness draws on, e.g. claude-sdk uses the claude plan. */
export function usageAccount(harness: HarnessKind | undefined): HarnessKind {
	const kind = resolveHarness(harness);
	const prefix = harnessUsageAccounts[kind]?.windowPrefix;
	const kinds = Object.keys(harnessUsageAccounts) as HarnessKind[];
	return (
		kinds.find(
			(other) => harnessUsageAccounts[other].windowPrefix === prefix,
		) ?? kind
	);
}
