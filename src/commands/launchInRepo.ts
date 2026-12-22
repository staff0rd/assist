import chalk from "chalk";
import { expandTilde } from "../shared/expandTilde";
import {
	type GithubAssistMode,
	githubAssistModes,
} from "../shared/githubAssistModes";
import { loadConfig } from "../shared/loadConfig";
import { readStdinBuffer } from "./backlog/import/readStdinBuffer";
import { resolveTargetRepo } from "./launchInRepo/resolveTargetRepo";
import { reviewHandoffPrompt } from "./launchInRepo/reviewHandoffPrompt";
import { isDaemonRunning } from "./sessions/daemon/connectToDaemon";
import { requestAssistSession } from "./sessions/shared/requestAssistSession";

type LaunchInRepoOptions = {
	repo: string;
	description?: string;
	harness?: string;
	model?: string | false;
	confirmed?: boolean;
};

async function readDescription(value: string | undefined): Promise<string> {
	const text =
		value === "-" ? (await readStdinBuffer()).toString("utf8") : value;
	if (text?.trim()) return text;
	throw new Error(
		value === "-"
			? "No description was provided on stdin"
			: "--repo needs a description: pass it as an argument, or - to read it from stdin",
	);
}

function modelArgs(model: string | false | undefined): string[] {
	if (model === false) return ["--no-model"];
	return model ? ["--model", model] : [];
}

async function startInRepo(
	mode: GithubAssistMode,
	{ repo, description, harness, model, confirmed }: LaunchInRepoOptions,
): Promise<void> {
	const cwd = resolveTargetRepo(repo, expandTilde(loadConfig().clone.baseDir));
	const prompt = await readDescription(description);
	if (!(await isDaemonRunning()))
		throw new Error("No sessions daemon is running");
	if (!(await reviewHandoffPrompt({ mode, cwd, prompt, confirmed }))) return;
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
