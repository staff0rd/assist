import type { BrowserIdentity } from "../extension/browserLink/types";

export function formatPendingExtension(
	browser: BrowserIdentity | undefined,
	packed: string | undefined,
): string | undefined {
	if (!browser?.agentProfile || !packed) return undefined;
	return `extension update: v${packed} is packed and waiting for the agent profile's Firefox to restart, or for the user to click Install in its assist options`;
}
