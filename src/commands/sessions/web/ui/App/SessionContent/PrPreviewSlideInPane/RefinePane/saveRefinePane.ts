import type { SavedRefinePane } from "./SavedRefinePane";

export function saveRefinePane(key: string, pane: SavedRefinePane): void {
	try {
		localStorage.setItem(key, JSON.stringify(pane));
	} catch {
		// Storage can be unavailable (private window); the pane still works without it.
	}
}
