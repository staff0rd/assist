import { harnessEnvironmentMarkers } from "../shared/harnessAdapters/harnessEnvironmentMarkers";
import type { HarnessKind } from "../shared/harnesses";
import { declaredHarness } from "./declaredHarness";

let declaredByHookEntryPoint: HarnessKind | undefined;

export function markActiveHarness(harness: HarnessKind | undefined): void {
	declaredByHookEntryPoint = harness;
}

export function activeHarness(): HarnessKind | undefined {
	if (declaredByHookEntryPoint) return declaredByHookEntryPoint;
	const detected = (
		Object.keys(harnessEnvironmentMarkers) as HarnessKind[]
	).find((kind) => harnessEnvironmentMarkers[kind]?.());
	return detected ?? declaredHarness();
}
