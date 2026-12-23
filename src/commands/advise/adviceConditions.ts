import { existsSync } from "node:fs";
import { join } from "node:path";
import { askQuestionEnabled } from "../askQuestion/askQuestionEnabled";
import type { AdviceContext } from "./AdviceContext";
import { verifyRunCommandNames } from "./verifyRunCommandNames";

type AdviceCondition = {
	whenMet: string;
	whenUnmet: string;
	matches: (context: AdviceContext) => boolean;
};

function repoFile(file: string, label: string): AdviceCondition {
	return {
		whenMet: `the repo has ${label}`,
		whenUnmet: `the repo has no ${label}`,
		matches: ({ rootDir }) => existsSync(join(rootDir, file)),
	};
}

export const adviceConditions: Record<string, AdviceCondition> = {
	always: {
		whenMet: "always included",
		whenUnmet: "always included",
		matches: () => true,
	},
	jira: {
		whenMet: "jira is configured",
		whenUnmet: "jira is not configured",
		matches: ({ config }) => config.jira !== undefined,
	},
	assistSession: {
		whenMet: "the session was launched by assist",
		whenUnmet: "the session was not launched by assist",
		matches: ({ assistSession }) => assistSession,
	},
	notSdk: {
		whenMet: "the session is not driven through the SDK",
		whenUnmet: "the session is driven through the SDK",
		matches: ({ sdkSession }) => !sdkSession,
	},
	chromeOff: {
		whenMet: "harness.claudeSdkChrome is not true",
		whenUnmet: "harness.claudeSdkChrome is true, so Claude in Chrome is used",
		matches: ({ config }) => config.harness.claudeSdkChrome !== true,
	},
	askQuestion: {
		whenMet:
			"sessions.askQuestion is on in an assist-launched session whose harness wakes the agent when the answer arrives",
		whenUnmet:
			"the session was not launched by assist, sessions.askQuestion is off, or the harness cannot wake the agent when the answer arrives",
		matches: ({ assistSession, config, previewAnswerWait }) =>
			assistSession && previewAnswerWait && askQuestionEnabled(config),
	},
	typescript: repoFile("tsconfig.json", "a tsconfig.json"),
	filenameConvention: repoFile(
		join("oxlint-rules", "filenameConvention.ts"),
		"oxlint-rules/filenameConvention.ts",
	),
	claudeSettings: repoFile(
		join("claude", "settings.json"),
		"claude/settings.json",
	),
	verify: {
		whenMet: "the repo has verify commands",
		whenUnmet: "the repo has no verify* run command",
		matches: (context) =>
			context.config.advice?.verify !== undefined ||
			verifyRunCommandNames(context).length > 0,
	},
};
