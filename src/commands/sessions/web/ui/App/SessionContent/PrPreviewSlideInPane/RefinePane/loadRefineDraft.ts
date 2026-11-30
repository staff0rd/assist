import type { SavedRefineDraft } from "./SavedRefineDraft";

export function loadRefineDraft(key: string): SavedRefineDraft | null {
	try {
		const raw = localStorage.getItem(key);
		return raw ? (JSON.parse(raw) as SavedRefineDraft) : null;
	} catch {
		return null;
	}
}
