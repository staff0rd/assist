import type { Page } from "playwright";
import type { HighLevelManualTesting } from "../../highLevel/types";
import type { ReportedCheckout } from "../checkouts/ReportedCheckout";
import type { InstanceAuth } from "../auth/InstanceAuth";
import type { StepErrorLog } from "../logs/createStepErrorLog";
import { buildStepPrompt } from "./buildStepPrompt";
import { createInputTools } from "./createInputTools";
import { createPageTools } from "./createPageTools";
import { createVerdictTool } from "./createVerdictTool";
import type { StepAgent } from "./StepAgent";
import type { StepVerdict } from "./StepVerdict";
import { stepScreenshotPath } from "./stepScreenshotPath";

export type ManualStepsInput = {
	url: string;
	manualTesting: HighLevelManualTesting;
	reportDir: string;
	abort: AbortController;
	headed?: boolean;
	errorLog: StepErrorLog;
	auth?: InstanceAuth;
	checkouts?: ReportedCheckout[];
};

export async function runManualStep(
	page: Page,
	input: ManualStepsInput,
	index: number,
	earlier: StepVerdict[],
	agent: StepAgent,
): Promise<StepVerdict> {
	const { action, expect } = input.manualTesting.steps[index];
	const step = index + 1;
	const screenshot = stepScreenshotPath(input.reportDir, step);
	let recorded: Pick<StepVerdict, "verdict" | "note"> | undefined;
	const verdictTool = createVerdictTool(async (verdict) => {
		await page.screenshot({ path: screenshot });
		recorded = verdict;
	});
	await agent({
		prompt: buildStepPrompt(input.url, input.manualTesting, index, earlier),
		tools: [
			...createPageTools(page, input.url),
			...createInputTools(page),
			verdictTool,
		],
		cwd: input.reportDir,
		abort: input.abort,
	});
	if (!recorded) {
		await page.screenshot({ path: screenshot });
		recorded = { verdict: "unsure", note: "The agent recorded no verdict." };
	}
	return { step, action, expect, ...recorded, screenshot };
}
