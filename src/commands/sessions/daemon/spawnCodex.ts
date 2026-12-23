import { buildHarnessCodexArgs } from "../../../shared/buildHarnessCodexArgs";
import { codexIsolatedHookArgs } from "../../../shared/codexIsolatedHookArgs";
import { codexSandboxArgs } from "../../../shared/codexSandboxArgs";
import { codexSessionEnvArgs } from "../../../shared/codexSessionEnvArgs";
import { promptArgs } from "../../../shared/promptArgs";
import { codexDeveloperInstructionsArgs } from "./codexDeveloperInstructionsArgs";
import { prepareCodexLaunch } from "./prepareCodexLaunch";
import { spawnPty } from "./spawnPty";

type SpawnOpts = {
	prompt?: string;
	resumeSessionId?: string;
	cwd?: string;
	sessionId?: string;
	appendSystemPromptFile?: string;
	model?: string;
};

export function spawnCodex(opts: SpawnOpts = {}) {
	prepareCodexLaunch(opts.cwd);
	const override = opts.model
		? { args: ["-m", opts.model], env: {} }
		: buildHarnessCodexArgs();
	const sessionEnv = codexSessionEnvArgs({
		ASSIST_SESSION: "1",
		ASSIST_SESSION_ID: opts.sessionId,
		ASSIST_BACKLOG_ITEM_ID: process.env.ASSIST_BACKLOG_ITEM_ID,
		ASSIST_HARNESS: "codex",
	});
	return spawnPty(
		[
			"codex",
			...codexIsolatedHookArgs(),
			...override.args,
			...sessionEnv,
			...codexSandboxArgs(),
			...codexDeveloperInstructionsArgs(opts.appendSystemPromptFile),
			...codexArgs(opts),
		],
		opts.cwd,
		opts.sessionId,
		{ ...override.env, ASSIST_HARNESS: "codex" },
	);
}

function codexArgs(opts: SpawnOpts): string[] {
	const prompt = promptArgs(opts.prompt);
	if (opts.resumeSessionId) return ["resume", opts.resumeSessionId, ...prompt];
	return prompt;
}
