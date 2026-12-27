import type { browserApi } from "./browserApi";

type Api = NonNullable<ReturnType<typeof browserApi>>;

/** Returns a function that stops watching. */
export function watchTabClose(
	api: Api,
	tabId: number,
	onClose: () => void,
): () => void {
	const listener = (closed: number) => {
		if (closed === tabId) onClose();
	};
	api.tabs.onRemoved?.addListener(listener);
	return () => api.tabs.onRemoved?.removeListener?.(listener);
}
