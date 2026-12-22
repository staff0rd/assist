import { approvedScriptRunner } from "./approvedScriptRunner";
import type { browserApi } from "./browserApi";
import { executeApprovedScript } from "./executeApprovedScript";
import { probeReply } from "./probeReply";
import { sendBadge } from "./sendBadge";
import { storedRunAllowances } from "./storedRunAllowances";
import { storeRunAllowance } from "./storeRunAllowance";
import type { BrowserReply, ProbeAnswer, RunApproval } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function runApprovedScript(
	api: Api,
	tab: { id: number; url: string },
	askTab: () => Promise<ProbeAnswer | undefined>,
	{ code, doing }: { code: string; doing?: string },
): Promise<BrowserReply<"run">> {
	const tabUrl = tab.url;
	const runner = await approvedScriptRunner(api);
	if (typeof runner === "string") return { ok: false, tabUrl, error: runner };
	const execute = (host: string) =>
		executeApprovedScript(runner, tab.id, code, host);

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

	const approval = probeReply("run", tabUrl, await askTab());
	if (!approval.ok) return approval;
	const { decision, host } = approval.result as unknown as RunApproval;
	if (decision !== "run" && decision !== "allow")
		return { ok: true, result: { tabUrl, outcome: decision } };
	if (decision === "allow") await storeRunAllowance(host);
	return { ok: true, result: { tabUrl, ...(await execute(host)) } };
}
