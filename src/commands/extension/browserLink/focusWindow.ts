import { askFirefox } from "./askFirefox";
import type { browserApi } from "./browserApi";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function focusWindow(
	api: Api,
	windowId: number,
): Promise<boolean> {
	if (!api.windows?.update) return false;
	await askFirefox(api.windows.update(windowId, { focused: true }));
	return true;
}
