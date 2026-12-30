import { Codex } from "@openai/codex-sdk";
import { daemonLog } from "../../daemonLog";
import { prepareCodexLaunch } from "../../prepareCodexLaunch";
import type { DrivenSessionDriver } from "../DrivenSessionDriver";
import { awaitCodexResume } from "./awaitCodexResume";
import { codexSdkOptions } from "./codexSdkOptions";
import { codexTurnEvents } from "./codexTurnEvents";
import { createCodexTurnRunner } from "./createCodexTurnRunner";
import { hideCodexSdkConsole } from "./hideCodexSdkConsole";

export const codexSdkDriver: DrivenSessionDriver = {
	harness: "codex-sdk",
	start: ({ opts, label, abort, control, input, childEnv }) => {
		prepareCodexLaunch(opts.cwd);
		hideCodexSdkConsole();
		const options = codexSdkOptions(opts, childEnv);
		daemonLog(
			`${label} codex sdk thread starting: codex ${options.codex.codexPathOverride ?? "bundled"}, thread ${opts.resumeId ?? "new"}, sandbox ${options.thread.sandboxMode}, cwd ${opts.cwd ?? process.cwd()}`,
		);
		const runTurn = createCodexTurnRunner(
			new Codex(options.codex),
			options.thread,
			{ opts, label, abort, control },
		);
		if (opts.resumeId) awaitCodexResume(label, opts.resumeId, control);
		const turns = codexTurnEvents(input, runTurn, label);
		return { events: turns.events, interrupt: turns.interrupt };
	},
};
