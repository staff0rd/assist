import { type HarnessKind, harnesses } from "../shared/harnesses";

export function declaredHarness(): HarnessKind | undefined {
	const declared = process.env.ASSIST_HARNESS;
	return declared && Object.hasOwn(harnesses, declared)
		? (declared as HarnessKind)
		: undefined;
}
