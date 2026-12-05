import type { CaptureSessionStep } from "../captureSetupStepSchema";
import { captureHarnessEngine } from "./captureHarnessEngine";

export function createMessage(cwd: string, step: CaptureSessionStep) {
	const inPlace = step.worktree ? { inPlace: true } : {};
	if (!step.command)
		return {
			type: "create",
			cwd,
			prompt: step.prompt,
			...inPlace,
			harness: step.harness ?? captureHarnessEngine(),
		};
	return {
		type: "create-assist",
		cwd,
		assistArgs: [
			step.command,
			"--once",
			...(step.harness ? ["--harness", step.harness] : []),
			step.prompt,
		],
		title: step.title,
		...inPlace,
	};
}
