import { grantRefusal } from "../siteGrant/grantRefusal";
import { probeReply } from "./probeReply";
import type {
	BrowserReply,
	ProbeAnswer,
	RunApproval,
	RunDecision,
} from "./types";

export type ScriptDecision =
	| { decision: Exclude<RunDecision, "closed">; host: string }
	| (BrowserReply & { ok: false });

const PANEL_FAILS_WITHIN_MS = 500;

/** What the page's panel decided, or why there is no decision. */
export function scriptDecision(
	answer: ProbeAnswer | undefined,
	{
		tabUrl,
		wants,
		askedAt,
	}: { tabUrl: string; wants: string; askedAt: number },
): ScriptDecision {
	// why: a page that cannot show the panel at all fails at once
	if (!answer && Date.now() - askedAt > PANEL_FAILS_WITHIN_MS)
		return {
			ok: false,
			tabUrl,
			error: `the page closed, reloaded or changed before the user answered the request to let assist ${wants}, so the script was not run`,
		};
	const reply = probeReply("run", tabUrl, answer);
	if (!reply.ok) return reply;
	const { decision, host } = reply.result as unknown as RunApproval;
	if (decision !== "closed") return { decision, host };
	return { ok: false, tabUrl, error: grantRefusal("closed", wants) ?? "" };
}
