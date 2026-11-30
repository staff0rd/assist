import type { SavedRefinePane } from "./SavedRefinePane";

export function loadRefinePane(key: string): SavedRefinePane | null {
	try {
		const raw = localStorage.getItem(key);
		return raw ? (JSON.parse(raw) as SavedRefinePane) : null;
	} catch {
		return null;
	}
}
