import { approvedScriptRunner } from "./approvedScriptRunner";
import { type AskTab, askScriptApproval } from "./askScriptApproval";
import type { browserApi } from "./browserApi";
import { executeApprovedScript } from "./executeApprovedScript";
import type { RequestHooks } from "./RequestHooks";
import { sendBadge } from "./sendBadge";
import { storedRunAllowances } from "./storedRunAllowances";
import { storeRunAllowance } from "./storeRunAllowance";
import { tabTurns } from "./tabTurns";
import type { BrowserReply } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function runApprovedScript(
	api: Api,
	tab: { id: number; url: string },
	askTab: AskTab,
	{ code, doing }: { code: string; doing?: string },
	hooks: RequestHooks,
): Promise<BrowserReply<"run">> {
	const tabUrl = tab.url;
	const runner = await approvedScriptRunner(api, hooks.owner);
	if (typeof runner === "string") return { ok: false, tabUrl, error: runner };
	const execute = (host: string) =>
		tabTurns.shared(tab.id, () =>
			executeApprovedScript(runner, tab.id, code, host),
		);

	const tabHost = new URL(tabUrl).host;
	const allowance = (await storedRunAllowances()).find(
		({ host }) => host === tabHost,
	);
	if (allowance) {
		await sendBadge(api, tab.id, "show", doing);
		const outcome = await execute(allowance.host);
		return {
			ok: true,
			result:
				outcome.outcome === "ran" || outcome.outcome === "error"
					? { tabUrl, ...outcome, allowance }
					: { tabUrl, ...outcome },
		};
	}

	const approval = await askScriptApproval(api, tab, askTab, hooks);
	if ("ok" in approval) return approval;
	const { decision, host } = approval;
	if (decision !== "run" && decision !== "allow")
		return { ok: true, result: { tabUrl, outcome: decision } };
	if (decision === "allow") await storeRunAllowance(host);
	return { ok: true, result: { tabUrl, ...(await execute(host)) } };
}
