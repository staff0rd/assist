import { Codex } from "@openai/codex-sdk";
import { buildHarnessCodexArgs } from "../../../../shared/buildHarnessCodexArgs";
import { envDetachedFromTrackedSession } from "../../../../shared/envDetachedFromTrackedSession";
import { codexSdkConfig } from "../../../sessions/daemon/sdk/codex/codexSdkConfig";
import { codexSdkExecutable } from "../../../sessions/daemon/sdk/codex/codexSdkExecutable";
import { hideCodexSdkConsole } from "../../../sessions/daemon/sdk/codex/hideCodexSdkConsole";
import { describeToolUse } from "./describeToolUse";
import { serveMcpTools } from "./serveMcpTools";
import { stepToolServer } from "./stepToolServer";
import type { StepAgentInput } from "./StepAgent";

function definedEnv(env: NodeJS.ProcessEnv): Record<string, string> {
	return Object.fromEntries(
		Object.entries(env).filter(
			(entry): entry is [string, string] => entry[1] !== undefined,
		),
	);
}

export async function runCodexStepAgent(input: StepAgentInput): Promise<void> {
	const server = await serveMcpTools(stepToolServer, input.tools);
	try {
		const override = buildHarnessCodexArgs();
		const config = codexSdkConfig([
			...override.args,
			"-c",
			`mcp_servers.${stepToolServer}.url="${server.url}"`,
			"-c",
			`mcp_servers.${stepToolServer}.default_tools_approval_mode="approve"`,
		]);
		hideCodexSdkConsole();
		const codex = new Codex({
			codexPathOverride: codexSdkExecutable(),
			configOverrides: config.configOverrides,
			env: definedEnv(envDetachedFromTrackedSession(override.env)),
		});
		const thread = codex.startThread({
			model: config.model,
			workingDirectory: input.cwd,
			sandboxMode: "read-only",
			approvalPolicy: "never",
			skipGitRepoCheck: true,
		});
		const { events } = await thread.runStreamed(input.prompt, {
			signal: input.abort.signal,
		});
		for await (const event of events) {
			if (event.type === "turn.failed") throw new Error(event.error.message);
			if (event.type === "item.started" && event.item.type === "mcp_tool_call")
				console.log(
					`    ${describeToolUse(event.item.tool, event.item.arguments)}`,
				);
		}
	} finally {
		await server.close();
	}
}
