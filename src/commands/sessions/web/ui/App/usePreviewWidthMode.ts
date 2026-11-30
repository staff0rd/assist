import { useSyncExternalStore } from "react";
import type { DiffPanelMode } from "./toggleDiffPanel";

const modes = new Map<string, DiffPanelMode>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

export function setPreviewWidthMode(sessionId: string, mode: DiffPanelMode) {
	if ((modes.get(sessionId) ?? "half") === mode) return;
	modes.set(sessionId, mode);
	for (const listener of listeners) listener();
}

export function togglePreviewWidthMode(sessionId: string) {
	setPreviewWidthMode(
		sessionId,
		modes.get(sessionId) === "full" ? "half" : "full",
	);
}

const serverSnapshot = (): DiffPanelMode => "half";

export function usePreviewWidthMode(sessionId: string): DiffPanelMode {
	return useSyncExternalStore(
		subscribe,
		() => modes.get(sessionId) ?? "half",
		serverSnapshot,
	);
}
