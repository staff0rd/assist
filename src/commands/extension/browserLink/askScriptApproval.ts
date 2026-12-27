import { grantRefusal } from "../siteGrant/grantRefusal";
import { answerRunApproval } from "./answerRunApproval";
import type { browserApi } from "./browserApi";
import { findTab } from "./findTab";
import { probeReply } from "./probeReply";
import { reportPrompt } from "./reportPrompt";
import type { RequestHooks } from "./RequestHooks";
import type {
	BrowserReply,
	ProbeAnswer,
	RunApproval,
	RunDecision,
} from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

/** Asks the tab to show its panel, which `approval` names. */
export type AskTab = (approval: string) => Promise<ProbeAnswer | undefined>;

type Approval = { decision: Exclude<RunDecision, "closed">; host: string };

export async function askScriptApproval(
	api: Api,
	tab: { id: number; url: string },
	askTab: AskTab,
	hooks: RequestHooks,
): Promise<Approval | (BrowserReply & { ok: false })> {
	const domain = new URL(tab.url).host;
	const wants = `run a script on ${domain}`;
	const approval = crypto.randomUUID();
	const shown = await findTab(api, tab.id).catch(() => undefined);
	const answer = await reportPrompt(
		hooks,
		{
			wants,
			ask: { domain, tab: shown?.title, remote: true },
			locate: () => ({ tabId: tab.id }),
			answer: (given) => answerRunApproval(api, tab.id, approval, given),
		},
		() => askTab(approval),
	);
	const reply = probeReply("run", tab.url, answer);
	if (!reply.ok) return reply;
	const { decision, host } = reply.result as unknown as RunApproval;
	if (decision !== "closed") return { decision, host };
	const error = grantRefusal("closed", wants) ?? "";
	return { ok: false, tabUrl: tab.url, error };
}
