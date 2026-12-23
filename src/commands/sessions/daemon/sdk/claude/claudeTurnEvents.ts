import type { SDKMessage } from "@anthropic-ai/claude-agent-sdk";
import type { DrivenTurnEvent } from "../DrivenTurnEvent";
import { claudeTurnProgress } from "./claudeTurnProgress";
import { createSdkBackgroundTasks } from "./createSdkBackgroundTasks";
import { createSdkModelObserver } from "./createSdkModelObserver";
import { createSdkUsageObserver } from "./createSdkUsageObserver";
import { createTurnCacheUsage } from "./createTurnCacheUsage";
import { logSdkMessage } from "./logSdkMessage";
import { sdkContextReader } from "./sdkContextReader";
import { sdkTurnStatus } from "./sdkTurnStatus";

export async function* claudeTurnEvents(
	messages: AsyncIterable<SDKMessage>,
	label: string,
): AsyncGenerator<DrivenTurnEvent> {
	const observeUsage = createSdkUsageObserver(
		label,
		sdkContextReader(messages),
	);
	const turnCacheUsage = createTurnCacheUsage();
	const backgroundTasks = createSdkBackgroundTasks();
	const observeModel = createSdkModelObserver();
	for await (const message of messages) {
		logSdkMessage(label, message);
		const contextTokens = observeUsage(message);
		if (contextTokens !== undefined && message.type === "result")
			yield {
				kind: "context",
				tokens: contextTokens,
				usage: turnCacheUsage(message),
			};
		if (message.type === "system" && message.subtype === "init")
			yield { kind: "conversation", id: message.session_id };
		const model = observeModel(message);
		if (model) yield { kind: "model", model };
		const status = sdkTurnStatus(message);
		if (status) yield { kind: "status", status };
		const background = backgroundTasks(message);
		if (background) yield { kind: "background", tasks: background };
		if (message.type === "prompt_suggestion")
			yield { kind: "suggestion", text: message.suggestion || null };
		yield* claudeTurnProgress(message);
	}
}
