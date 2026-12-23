import type {
	BrowserChoice,
	BrowserIdentity,
} from "../../../extension/browserLink/types";

/** When any browser, and each agent profile, last disconnected. */
export function createDisconnects(now: () => number) {
	let lastAt: number | undefined;
	const agentAt = new Map<string, number>();
	return {
		record({ agentProfile }: BrowserIdentity): void {
			lastAt = now();
			if (agentProfile) agentAt.set(agentProfile, lastAt);
		},
		agoMs(choice: BrowserChoice): number | undefined {
			const at =
				typeof choice === "string" ? lastAt : agentAt.get(choice.agentProfile);
			return at === undefined ? undefined : now() - at;
		},
	};
}
