import { copyFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import type { CaptureSetupStep } from "../captureSetupStepSchema";
import { docsPaths } from "../docsPaths";
import { closePreviews } from "./closePreviews";
import type { CaptureHome } from "./createCaptureHome";
import { resetBacklog } from "./resetBacklog";
import { resetCaptureRepos } from "./resetCaptureRepos";
import { removeCaptureWorktrees } from "./removeCaptureWorktrees";
import { resetPeers } from "./resetPeers";
import { resetSandboxOrigin } from "./resetSandboxOrigin";
import { runAssist } from "./runAssist";
import { runSetupStep } from "./runSetupStep";
import { fakeGhResponsesFile } from "./writeFakeGhResponse";

export function sessionStateTracker(capture: CaptureHome) {
	let current = "[]";
	return async (steps: CaptureSetupStep[]) => {
		const next = JSON.stringify(steps);
		if (next === current) return;
		if (current !== "[]") {
			closePreviews(capture);
			// Drain keeps a session holding uncommitted work, so discard it first.
			resetCaptureRepos(capture);
			runAssist(capture, ["daemon", "drain", "--yes"]);
			resetPeers(capture);
			removeCaptureWorktrees(capture);
			rmSync(join(capture.home, ".claude", "projects"), {
				recursive: true,
				force: true,
			});
			rmSync(join(capture.home, ".fake-gh.json"), { force: true });
			rmSync(fakeGhResponsesFile(capture), { force: true });
			capture.apiStubs.clear();
			copyFileSync(docsPaths.captureConfig, join(capture.home, ".assist.yml"));
			await resetBacklog(capture);
			if (current.includes('"sandboxOrigin"')) resetSandboxOrigin(capture);
			if (needsFreshServer(current, next)) await capture.restartServer?.();
		}
		for (const step of steps) await runSetupStep(capture, step);
		current = next;
	};
}

// The web server and daemon cache each repo's origin and recent gh output, so
// only a restart forgets an origin a sandboxOrigin step set, or lets fake gh
// answers from openPr and gh steps replace ones already cached.
function needsFreshServer(current: string, next: string): boolean {
	return (
		current.includes('"sandboxOrigin"') ||
		next.includes('"openPr"') ||
		next.includes('"gh"')
	);
}
