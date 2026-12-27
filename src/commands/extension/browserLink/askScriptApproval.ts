import { probeReply } from "./probeReply";
import { reportPrompt } from "./reportPrompt";
import type { RequestHooks } from "./RequestHooks";
import type { BrowserReply, ProbeAnswer, RunApproval } from "./types";

export async function askScriptApproval(
	tab: { id: number; url: string },
	askTab: () => Promise<ProbeAnswer | undefined>,
	hooks: RequestHooks,
): Promise<RunApproval | (BrowserReply & { ok: false })> {
	const wants = `run a script on ${new URL(tab.url).host}`;
	const answer = await reportPrompt(
		hooks,
		{ wants, locate: () => ({ tabId: tab.id }) },
		askTab,
	);
	const reply = probeReply("run", tab.url, answer);
	return reply.ok ? (reply.result as unknown as RunApproval) : reply;
}
