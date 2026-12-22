import type { browserApi } from "./browserApi";
import type { BrowserTab } from "./pickTargetTab";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function focusTab(api: Api, tab: BrowserTab & { id: number }) {
	if (!api.tabs.update) throw new Error("this Firefox cannot switch tabs");
	await api.tabs.update(tab.id, { active: true });
	return { ...tab, active: true };
}
