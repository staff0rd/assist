import type { OpenPrompt } from "./openPrompts";
import type { RequestHooks } from "./RequestHooks";
import type { PromptAsk } from "./types";

type ReportedPrompt = OpenPrompt & { wants: string; ask?: PromptAsk };

export async function reportPrompt<T>(
	{ onGrant, trackPrompt }: RequestHooks,
	{ wants, ask, ...prompt }: ReportedPrompt,
	untilAnswered: () => Promise<T>,
): Promise<T> {
	const forget = trackPrompt?.(prompt);
	onGrant?.({ state: "waiting", wants, ...(ask && { ask }) });
	try {
		return await untilAnswered();
	} finally {
		forget?.();
		onGrant?.({ state: "answered", wants });
	}
}
