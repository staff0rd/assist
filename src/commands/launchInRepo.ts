import chalk from "chalk";
import { expandTilde } from "../shared/expandTilde";
import {
	type GithubAssistMode,
	githubAssistModes,
} from "../shared/githubAssistModes";
import { loadConfig } from "../shared/loadConfig";
import { assertHandoffPromptLength } from "./launchInRepo/assertHandoffPromptLength";
import { resolveTargetRepo } from "./launchInRepo/resolveTargetRepo";
import { reviewHandoffPrompt } from "./launchInRepo/reviewHandoffPrompt";
import { isDaemonRunning } from "./sessions/daemon/connectToDaemon";
import { requestAssistSession } from "./sessions/shared/requestAssistSession";
import { readDescription } from "./launchInRepo/readDescription";

type LaunchInRepoOptions = {
	repo: string;
	description?: string;
	harness?: string;
	model?: string | false;
	confirmed?: boolean;
};

function modelArgs(model: string | false | undefined): string[] {
	if (model === false) return ["--no-model"];
	return model ? ["--model", model] : [];
}

async function startInRepo(
	mode: GithubAssistMode,
	{ repo, description, harness, model, confirmed }: LaunchInRepoOptions,
): Promise<void> {
	const cwd = resolveTargetRepo(repo, expandTilde(loadConfig().clone.baseDir));
	const draft = await readDescription(description);
	assertHandoffPromptLength(draft);
	if (!(await isDaemonRunning()))
		throw new Error("No sessions daemon is running");
	const prompt = await reviewHandoffPrompt({
		mode,
		cwd,
		prompt: draft,
		confirmed,
	});
	if (prompt === undefined) return;
	const sessionId = await requestAssistSession(
		[
			...githubAssistModes[mode],
			...(harness ? ["--harness", harness] : []),
			...modelArgs(model),
			// why: the CLI would parse a prompt opening with a dash (a markdown list) as an option
			...(prompt.startsWith("-") ? ["--"] : []),
			prompt,
		],
		cwd,
	);
	console.log(`Started ${mode} session ${sessionId} in ${cwd} with prompt:\n`);
	console.log(prompt);
}

export async function launchInRepo(
	mode: GithubAssistMode,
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
