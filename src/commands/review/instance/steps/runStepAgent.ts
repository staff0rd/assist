import {
	createSdkMcpServer,
	query,
	tool,
} from "@anthropic-ai/claude-agent-sdk";
import { claudeEntrypointEnv } from "../../../../shared/claudeEntrypointEnv";
import { resolveClaudeExecutable } from "../../../sessions/daemon/resolveClaudeExecutable";
import { describeToolUse } from "./describeToolUse";
import { stepToolServer } from "./stepToolServer";
import type { StepAgentInput } from "./StepAgent";

export async function runStepAgent(input: StepAgentInput): Promise<void> {
	const server = createSdkMcpServer({
		name: stepToolServer,
		tools: input.tools.map((t) =>
			tool(t.name, t.description, t.inputSchema, t.handler),
		),
	});
	const messages = query({
		prompt: input.prompt,
		options: {
			cwd: input.cwd,
			env: { ...process.env, ...claudeEntrypointEnv },
			tools: [],
			mcpServers: { [stepToolServer]: server },
			allowedTools: input.tools.map((t) => `mcp__${stepToolServer}__${t.name}`),
			permissionMode: "dontAsk",
			settingSources: [],
			maxTurns: 40,
			pathToClaudeCodeExecutable: resolveClaudeExecutable(),
			abortController: input.abort,
		},
	});
	for await (const message of messages) {
		if (message.type !== "assistant") continue;
		for (const block of message.message.content)
			if (block.type === "tool_use")
				console.log(`    ${describeToolUse(block.name, block.input)}`);
	}
}
