import type { browserApi } from "./browserApi";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function activateTab(
	api: Api,
	tab: { id: number; active: boolean },
): Promise<void> {
	if (tab.active) return;
	await api.tabs.update?.(tab.id, { active: true }).catch(() => undefined);
}
