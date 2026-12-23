import { agentClaimCode } from "./agentClaimCode";
import type { browserApi } from "./browserApi";
import type { BrowserTab } from "./pickTargetTab";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function findLaunchTab(
	api: Api,
): Promise<(BrowserTab & { id: number; windowId: number }) | undefined> {
	const tabs = await api.tabs.query({});
	const isAlone = ({ windowId }: BrowserTab) =>
		tabs.filter((tab) => tab.windowId === windowId).length === 1;
	const tab = tabs.find((t) => agentClaimCode(t.url) && isAlone(t));
	return tab?.id === undefined || tab.windowId === undefined
		? undefined
		: { ...tab, id: tab.id, windowId: tab.windowId };
}
