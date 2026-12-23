import chalk from "chalk";
import { expandTilde } from "../shared/expandTilde";
import { loadConfig } from "../shared/loadConfig";
import { assertHandoffPromptLength } from "./launchInRepo/assertHandoffPromptLength";
import {
	type HandoffMode,
	planHandoffLaunch,
} from "./launchInRepo/planHandoffLaunch";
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
};

async function startInRepo(
	mode: HandoffMode,
	{ repo, description, harness, model, confirmed }: LaunchInRepoOptions,
): Promise<void> {
	const cwd = resolveTargetRepo(repo, expandTilde(loadConfig().clone.baseDir));
	const draft = await readDescription(
		description,
		mode === "prompt" ? "prompt" : "description",
	);
	assertHandoffPromptLength(draft);
	const start = planHandoffLaunch({ mode, cwd, harness, model });
	if (!(await isDaemonRunning()))
		throw new Error("No sessions daemon is running");
	const prompt = await reviewHandoffPrompt({
		mode,
		cwd,
		prompt: draft,
		confirmed,
	});
	if (prompt === undefined) return;
	const sessionId = await start(prompt);
	console.log(`Started ${mode} session ${sessionId} in ${cwd} with prompt:\n`);
	console.log(prompt);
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
