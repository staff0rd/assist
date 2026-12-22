import type { RequestHooks } from "./RequestHooks";

export async function reportPrompt<T>(
	onGrant: RequestHooks["onGrant"],
	wants: string,
	ask: () => Promise<T>,
): Promise<T> {
	onGrant?.({ state: "waiting", wants });
	try {
		return await ask();
	} finally {
		onGrant?.({ state: "answered", wants });
	}
}
