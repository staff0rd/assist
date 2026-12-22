import { RulesPanel } from "./RulesPanel";
import { panelKey } from "./SplitPanel/panelKey";
import type { SplitPanelSource } from "./SplitPanel/SplitPanelSource";
import { toggleRulesPanelMode, useRulesPanel } from "./useRulesPanel";
import { useRulesSocketContext } from "./useRulesSocketContext";

export function useRulesPanelSource(cardId: string | null): SplitPanelSource {
	const { open, mode } = useRulesPanel();
	const socket = useRulesSocketContext();
	return {
		key: panelKey("rules"),
		content:
			open && socket ? <RulesPanel socket={socket} cardId={cardId} /> : null,
		mode,
		onToggleMode: toggleRulesPanelMode,
	};
}
