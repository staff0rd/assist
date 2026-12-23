import { extensionStorage } from "../sendToAssist/extensionStorage";

const AGENT_PROFILE_KEY = "browserLinkAgentProfile";

/** Remembers that this browser is the agent's, which an extension can't tell from its profile. */
export function createAgentRole() {
	let profile: string | undefined;
	let claim: string | undefined;

	return {
		async load(): Promise<void> {
			const stored = (
				await extensionStorage()
					?.get(AGENT_PROFILE_KEY)
					.catch(() => undefined)
			)?.[AGENT_PROFILE_KEY];
			if (typeof stored === "string") profile ??= stored;
		},
		profile: () => profile,
		/** The code to send until the web server accepts it. */
		claim: () => claim,
		claimWith(code: string): void {
			claim = code;
		},
		async remember(name: string): Promise<void> {
			profile = name;
			claim = undefined;
			await extensionStorage()
				?.set({ [AGENT_PROFILE_KEY]: name })
				.catch(() => undefined);
		},
	};
}
