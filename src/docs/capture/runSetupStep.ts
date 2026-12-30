import { execFileSync } from "node:child_process";
import type { CaptureSetupStep } from "../captureSetupStepSchema";
import { linkPeer } from "./linkPeer";
import { runAssist } from "./runAssist";
import type { CaptureHome } from "./createCaptureHome";
import { requestDaemon } from "./requestDaemon";
import { seedBacklogItem } from "./seedBacklogItem";
import { startScriptedSession } from "./startScriptedSession";
import { writeFakePr } from "./writeFakePr";
import { writeTranscript } from "./writeTranscript";
import { openHandoffStep } from "./openHandoffStep";
import { openPreviewStep } from "./openPreviewStep";
import { seedDataStep } from "./seedDataStep";

export async function runSetupStep(
	capture: CaptureHome,
	step: CaptureSetupStep,
): Promise<void> {
	if (await openPreviewStep(capture, step)) return;
	if (await openHandoffStep(capture, step)) return;
	if (await seedDataStep(capture, step)) return;
	if ("assist" in step) runAssist(capture, step.assist);
	else if ("sandboxOrigin" in step)
		execFileSync("git", ["remote", "set-url", "origin", step.sandboxOrigin], {
			cwd: capture.sandbox,
			env: capture.env,
		});
	else if ("session" in step) await startScriptedSession(capture, step.session);
	else if ("transcript" in step) writeTranscript(capture, step.transcript);
	else if ("backlogItem" in step) seedBacklogItem(capture, step.backlogItem);
	else if ("openPr" in step) writeFakePr(capture, step.openPr);
	else if ("peer" in step) await linkPeer(capture, step.peer);
	else if ("assistSession" in step)
		await requestDaemon(
			capture.home,
			{
				type: "create-assist",
				assistArgs: step.assistSession,
				cwd: capture.sandbox,
			},
			"created",
		);
	else if ("run" in step)
		await requestDaemon(
			capture.home,
			{ type: "create-run", runName: step.run, cwd: capture.sandbox },
			"created",
		);
}
