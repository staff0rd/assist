import type { LocatePrompt } from "./openPrompts";
import type { RequestHooks } from "./RequestHooks";

export async function reportPrompt<T>(
	{ onGrant, trackPrompt }: RequestHooks,
	wants: string,
	locate: LocatePrompt,
	ask: () => Promise<T>,
): Promise<T> {
	const forget = trackPrompt?.(locate);
	onGrant?.({ state: "waiting", wants });
	try {
		return await ask();
	} finally {
		forget?.();
		onGrant?.({ state: "answered", wants });
	}
}
