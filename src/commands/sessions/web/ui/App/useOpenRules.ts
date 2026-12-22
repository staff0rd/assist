import { useCallback } from "react";
import { useNavigate } from "react-router";
import { useCardModeContext } from "./useCardModeContext";
import { openRulesPanel, type RulesPanelView } from "./useRulesPanel";

/** Rules opens beside the selected session, so it leaves card mode and other pages. */
export function useOpenRules() {
	const navigate = useNavigate();
	const { cardMode, setCardMode } = useCardModeContext();
	return useCallback(
		(view: RulesPanelView = "rules") => {
			openRulesPanel(view);
			if (cardMode) setCardMode(false);
			navigate("/sessions");
		},
		[navigate, cardMode, setCardMode],
	);
}
