import { probeReply } from "./probeReply";
import { reportPrompt } from "./reportPrompt";
import type { RequestHooks } from "./RequestHooks";
import type { BrowserReply, ProbeAnswer, RunApproval } from "./types";

export async function askScriptApproval(
	tabUrl: string,
	askTab: () => Promise<ProbeAnswer | undefined>,
	{ onGrant }: RequestHooks,
): Promise<RunApproval | (BrowserReply & { ok: false })> {
	const wants = `run a script on ${new URL(tabUrl).host}`;
	const answer = await reportPrompt(onGrant, wants, askTab);
	const reply = probeReply("run", tabUrl, answer);
	return reply.ok ? (reply.result as unknown as RunApproval) : reply;
}
