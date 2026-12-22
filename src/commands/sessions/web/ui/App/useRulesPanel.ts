import { useSyncExternalStore } from "react";
import type { DiffPanelMode } from "./toggleDiffPanel";

export type RulesPanelView = "rules" | "payload";

type RulesPanelState = {
	open: boolean;
	view: RulesPanelView;
	mode: DiffPanelMode;
};

const CLOSED: RulesPanelState = { open: false, view: "rules", mode: "half" };

let state = CLOSED;
const listeners = new Set<() => void>();

function update(next: Partial<RulesPanelState>) {
	state = { ...state, ...next };
	for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

export function openRulesPanel(view: RulesPanelView = "rules") {
	update({ open: true, view });
}

export function closeRulesPanel() {
	update(CLOSED);
}

export function toggleRulesPanelMode() {
	update({ mode: state.mode === "full" ? "half" : "full" });
}

export function halveRulesPanel() {
	if (state.mode !== "half") update({ mode: "half" });
}

export function useRulesPanel(): RulesPanelState {
	return useSyncExternalStore(
		subscribe,
		() => state,
		() => CLOSED,
	);
}
