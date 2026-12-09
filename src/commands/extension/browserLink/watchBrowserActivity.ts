import type { browserApi } from "./browserApi";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const WINDOW_ID_NONE = -1;

export function watchBrowserActivity(api: Api, onActive: () => void): void {
	api.windows?.onFocusChanged?.addListener((windowId) => {
		if (windowId !== WINDOW_ID_NONE) onActive();
	});
	api.tabs.onActivated?.addListener(() => onActive());
}
