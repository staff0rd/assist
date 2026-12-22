import { findConfigUp, loadConfigFrom } from "../../shared/loadConfigFrom";
import { previewAnswerWaitBlocker } from "../askQuestion/previewAnswerWaitBlocker";
import { defersPreviewWait } from "../sessions/shared/defersPreviewWait";
import { sdkAgentEnv } from "../../shared/sdkAgentEnv";
import { sharedRulesReaching } from "../rules/shared/sharedRulesReaching";
import type { AdviceContext } from "./AdviceContext";

export function adviceContextFor(
	cwd: string,
	env: NodeJS.ProcessEnv = process.env,
): AdviceContext {
	const config = loadConfigFrom(cwd);
	return {
		config,
		rootDir: findConfigUp(cwd)?.rootDir ?? cwd,
		sharedRules: sharedRulesReaching(config.sharedRules, cwd),
		assistSession: env.ASSIST_SESSION === "1",
		previewAnswerWait: previewAnswerWaitBlocker() === undefined,
		deferredPreview: defersPreviewWait(env),
		sdkSession: env[sdkAgentEnv] === "1",
	};
}
