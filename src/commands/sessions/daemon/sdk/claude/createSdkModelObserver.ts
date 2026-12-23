import type { SDKMessage } from "@anthropic-ai/claude-agent-sdk";

// why: the CLI stamps this on the assistant messages it writes itself, such as API errors
const SYNTHETIC_MODEL = "<synthetic>";

export function createSdkModelObserver() {
	let current: string | undefined;
	return (message: SDKMessage): string | undefined => {
		const model = reportedModel(message);
		if (!model || model === SYNTHETIC_MODEL || model === current)
			return undefined;
		// why: init reports a context variant ("claude-opus-5-6[1m]") that the turn's assistant messages leave off
		if (message.type === "assistant" && current?.startsWith(`${model}[`))
			return undefined;
		current = model;
		return model;
	};
}

function reportedModel(message: SDKMessage): string | undefined {
	if (message.type === "system" && message.subtype === "init")
		return message.model;
	if (message.type === "assistant" && message.parent_tool_use_id === null)
		return message.message.model;
	return undefined;
}
