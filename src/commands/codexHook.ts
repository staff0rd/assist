import { markActiveHarness } from "../lib/activeHarness";
import { readStdin } from "../lib/readStdin";
import { currentExecutionIdentity } from "../shared/currentExecutionIdentity";
import { codexAdapter } from "../shared/harnessAdapters/codexAdapter";
import { parseCodexHookInput } from "./codexHook/parseCodexHookInput";
import { relayCodexUsage } from "./codexHook/relayCodexUsage";
import { reportCodexStatus } from "./codexHook/reportCodexStatus";
import { promptContextOutput } from "./sessions/promptContextOutput";
import { decideToolOperations } from "./toolPolicy/decideToolOperations";
import { logPolicyDeny } from "./toolPolicy/logPolicyDeny";
import { outputFor } from "./codexHook/outputFor";

const TOOL_EVENTS = new Set(["PreToolUse", "PermissionRequest"]);

export async function codexHook({
	part,
}: { part?: number } = {}): Promise<void> {
	markActiveHarness("codex");
	const input = parseCodexHookInput(await readStdin());
	if (!input) return;

	const operations =
		input.toolCall && TOOL_EVENTS.has(input.event)
			? codexAdapter.toolOperations(input.toolCall)
			: [];
	const identity = currentExecutionIdentity(input.sessionId);
	const decision = await decideToolOperations(operations, identity);
	const output = outputFor(input, decision, part);
	if (output) console.log(JSON.stringify(output));
	logPolicyDeny(operations, decision, identity, input.cwd);

	const context = await reportCodexStatus(input.event, decision !== undefined);
	if (context) console.log(promptContextOutput(context));
	await relayCodexUsage(input.event, input.transcriptPath);
}
