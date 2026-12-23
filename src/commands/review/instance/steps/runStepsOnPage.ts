import type { Page } from "playwright";
import type { ManualStepsResult } from "./ManualStepsResult";
import type { StepAgent } from "./StepAgent";
import { type ManualStepsInput, runManualStep } from "./runManualStep";
import { writeStepsReport } from "./writeStepsReport";

export async function runStepsOnPage(
	page: Page,
	input: ManualStepsInput,
	agent: StepAgent,
	videoOffset: () => number | undefined,
	result: ManualStepsResult,
): Promise<void> {
	await page.goto(input.url);
	for (const [index, { action }] of input.manualTesting.steps.entries()) {
		console.log(`Step ${index + 1}: ${action}`);
		const videoOffsetMs = videoOffset();
		input.errorLog.startStep(index + 1);
		const verdict = await runManualStep(
			page,
			input,
			index,
			result.verdicts,
			agent,
		);
		input.errorLog.endStep();
		result.verdicts.push({ ...verdict, videoOffsetMs });
		writeStepsReport(input.reportDir, input.url, result);
	}
}
