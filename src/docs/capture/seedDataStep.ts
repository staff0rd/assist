import type { CaptureSetupStep } from "../captureSetupStepSchema";
import { addNewsFeed } from "./addNewsFeed";
import type { CaptureHome } from "./createCaptureHome";
import { resolveTimeTokens } from "./resolveTimeTokens";
import { runCaptureSql } from "./runCaptureSql";
import { seedTestflight } from "./seedTestflight";
import { writeFakeGhResponse } from "./writeFakeGhResponse";

export async function seedDataStep(
	capture: CaptureHome,
	step: CaptureSetupStep,
): Promise<boolean> {
	if ("gh" in step) writeFakeGhResponse(capture, step.gh);
	else if ("sql" in step) await runCaptureSql(capture, step.sql);
	else if ("newsFeed" in step) await addNewsFeed(capture, step.newsFeed);
	else if ("connectMobile" in step)
		capture.apiStubs.set("/api/connect-mobile", {
			ok: true,
			...step.connectMobile,
		});
	else if ("apiStub" in step)
		capture.apiStubs.set(
			step.apiStub.path,
			resolveTimeTokens(step.apiStub.json),
		);
	else if ("testflight" in step) seedTestflight(capture, step.testflight);
	else return false;
	return true;
}
