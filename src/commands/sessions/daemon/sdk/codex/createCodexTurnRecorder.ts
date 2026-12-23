import type { Usage } from "@openai/codex-sdk";
import type { SdkSessionControl } from "../createSdkSessionProcess";
import { recordCodexTurnUsage } from "./recordCodexTurnUsage";

/* why: Codex SDK events carry no model, so it is read from the rollout with
 * the usage once a turn completes. */
export function createCodexTurnRecorder(
	label: string,
	sessionId: string | undefined,
	emit: SdkSessionControl["emit"],
) {
	let reported: string | undefined;
	return async (threadId: string | null, usage: Usage): Promise<void> => {
		const model = await recordCodexTurnUsage(label, sessionId, threadId, usage);
		if (!model || model === reported) return;
		reported = model;
		emit({ kind: "model", model });
	};
}
