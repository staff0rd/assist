import { execFileSync } from "node:child_process";
import { SANDBOX_REPO } from "./cloneCaptureRepos";
import type { CaptureHome } from "./createCaptureHome";

export function resetSandboxOrigin(capture: CaptureHome): void {
	execFileSync("git", ["remote", "set-url", "origin", SANDBOX_REPO], {
		cwd: capture.sandbox,
		env: capture.env,
	});
}
