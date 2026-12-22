import { useCallback } from "react";
import { useNavigate } from "react-router";
import { useCardModeContext } from "./useCardModeContext";
import { panelKey } from "./SplitPanel/panelKey";
import { raisePanel } from "./SplitPanel/raisePanel";
import { openRulesPanel, type RulesPanelView } from "./useRulesPanel";

/** Rules opens beside the selected session, so it leaves card mode and other pages. */
export function useOpenRules() {
	const navigate = useNavigate();
	const { cardMode, setCardMode } = useCardModeContext();
	return useCallback(
		(view: RulesPanelView = "rules") => {
			openRulesPanel(view);
			raisePanel(panelKey("rules"));
			if (cardMode) setCardMode(false);
			navigate("/sessions");
		},
		[navigate, cardMode, setCardMode],
	);
}
