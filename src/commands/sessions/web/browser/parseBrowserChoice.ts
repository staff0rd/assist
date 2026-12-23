import { firefoxProfileName } from "../../../../shared/firefoxProfileName";
import { loadConfig } from "../../../../shared/loadConfig";
import type { BrowserChoice } from "../../../extension/browserLink/types";

export function parseBrowserChoice(body: unknown): BrowserChoice | undefined {
	const choice = (body as { browser?: unknown } | undefined)?.browser;
	// why: a CLI older than the agent profile names no browser when --browser is left out
	if (choice === undefined)
		return { agentProfile: loadConfig().browser.agentProfile };
	if (typeof choice === "string") return choice;
	const { agentProfile, session } = (choice ?? {}) as Record<string, unknown>;
	const profile = firefoxProfileName.safeParse(agentProfile);
	if (!profile.success) return undefined;
	if (session !== undefined && (typeof session !== "string" || !session))
		return undefined;
	return { agentProfile: profile.data, session };
}
