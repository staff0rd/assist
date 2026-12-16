import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { captureRepos } from "../captureSetupStepSchema";
import type { CaptureHome } from "./createCaptureHome";

export function resetCaptureRepos(capture: CaptureHome): void {
	for (const repo of captureRepos) {
		const git = (...args: string[]) =>
			execFileSync("git", args, {
				cwd: join(capture.reposDir, repo),
				env: capture.env,
				stdio: "ignore",
			});
		git("reset", "--hard", "--quiet");
		git("clean", "-fd", "--quiet");
	}
}
