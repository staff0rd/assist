import { answerRunApproval } from "./answerRunApproval";
import type { browserApi } from "./browserApi";
import { createPanelLoss } from "./createPanelLoss";
import { findTab } from "./findTab";
import { reportPrompt } from "./reportPrompt";
import type { RequestHooks } from "./RequestHooks";
import { type ScriptDecision, scriptDecision } from "./scriptDecision";
import type { ProbeAnswer } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

/** Asks the tab to show its panel, which `approval` names. */
export type AskTab = (approval: string) => Promise<ProbeAnswer | undefined>;

export async function askScriptApproval(
	api: Api,
	tab: { id: number; url: string },
	askTab: AskTab,
	hooks: RequestHooks,
): Promise<ScriptDecision> {
	const domain = new URL(tab.url).host;
	const wants = `run a script on ${domain}`;
	const approval = crypto.randomUUID();
	const shown = await findTab(api, tab.id).catch(() => undefined);
	const loss = createPanelLoss(api, tab.id);
	const askedAt = Date.now();
	const answer = await reportPrompt(
		hooks,
		{
			wants,
			ask: { domain, tab: shown?.title, remote: true },
			locate: () => ({ tabId: tab.id }),
			answer: (given) =>
				answerRunApproval(api, tab.id, approval, given, loss.suspect),
		},
		() => Promise.race([askTab(approval), loss.lost]),
	).finally(loss.stop);
	return scriptDecision(answer, { tabUrl: tab.url, wants, askedAt });
}
