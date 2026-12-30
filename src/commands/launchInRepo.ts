import chalk from "chalk";
import { expandTilde } from "../shared/expandTilde";
import { loadConfig } from "../shared/loadConfig";
import { assertHandoffPromptLength } from "./launchInRepo/assertHandoffPromptLength";
import type { HandoffMode } from "./launchInRepo/HandoffMode";
import { planHandoffLaunch } from "./launchInRepo/planHandoffLaunch";
import { reportHandoffStarted } from "./launchInRepo/reportHandoffStarted";
import { resolveBranchStart } from "./launchInRepo/resolveBranchStart";
import { resolveTargetRepo } from "./launchInRepo/resolveTargetRepo";
import { reviewHandoffPrompt } from "./launchInRepo/reviewHandoffPrompt";
import { isDaemonRunning } from "./sessions/daemon/connectToDaemon";
import { readDescription } from "./launchInRepo/readDescription";

type LaunchInRepoOptions = {
	repo: string;
	description?: string;
	harness?: string;
	model?: string | false;
	confirmed?: boolean;
	branch?: string;
};

async function startInRepo(
	mode: HandoffMode,
	{ repo, description, harness, model, confirmed, branch }: LaunchInRepoOptions,
): Promise<void> {
	const cwd = resolveTargetRepo(repo, expandTilde(loadConfig().clone.baseDir));
	const draft = await readDescription(
		description,
		mode === "prompt" ? "prompt" : "description",
	);
	assertHandoffPromptLength(draft);
	const plan = planHandoffLaunch({ mode, cwd, harness, model, branch });
	if (!(await isDaemonRunning()))
		throw new Error("No sessions daemon is running");
	const start = await resolveBranchStart(cwd, branch);
	const approved = await reviewHandoffPrompt({
		mode,
		cwd,
		prompt: draft,
		harness: plan.harness,
		branch,
		start,
		confirmed,
	});
	if (!approved) return;
	reportHandoffStarted(
		{ mode, cwd, branch },
		await plan.start(approved),
		approved,
	);
}

export async function launchInRepo(
	mode: HandoffMode,
	options: LaunchInRepoOptions,
): Promise<void> {
	try {
		await startInRepo(mode, options);
	} catch (error) {
		const reason = error instanceof Error ? error.message : String(error);
		console.error(chalk.red(`No ${mode} session started: ${reason}`));
		process.exitCode = 1;
	}
}
