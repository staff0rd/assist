import type { HarnessKind } from "../../../../shared/harnesses";
import { harnessCapability } from "../../../../shared/harnessAdapters/harnessCapability";
import { createSdkRelay } from "./createSdkRelay";
import { publishWorkflowOutput } from "./publishWorkflowOutput";

export function createWorkflowRelay(
	harness: HarnessKind,
	label: string,
	command: string,
) {
	const relay = createSdkRelay(
		label,
		harnessCapability(harness, "tasks.background").supported,
		() => output.end(),
	);
	const output = publishWorkflowOutput(command, relay.emit);
	const handle: typeof relay.handle = {
		...relay.handle,
		// why: publishing on subscribe puts the workflow in the first broadcast after an install, so the UI never sees a gap between the two
		onEvent: (listener) => {
			relay.handle.onEvent(listener);
			output.start();
		},
	};
	return { relay: { ...relay, handle }, output };
}
