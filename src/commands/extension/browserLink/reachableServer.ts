import { discoverAssistServer } from "../sendToAssist/discoverAssistServer";
import { storedServerUrl } from "../sendToAssist/storedServerUrl";
import { serverAnswers } from "./serverAnswers";

/** The web server the link should open to, once it answers within `timeoutMs`. */
export async function reachableServer(
	timeoutMs: number,
): Promise<string | undefined> {
	const stored = await storedServerUrl();
	if (!stored) return discoverAssistServer(timeoutMs);
	return (await serverAnswers(stored, timeoutMs)) ? stored : undefined;
}
