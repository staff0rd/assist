import { useEffect } from "react";
import { useOpenRules } from "../../useOpenRules";
import type { RulesPanelView } from "../../useRulesPanel";

export function RulesRedirect({ view }: { view: RulesPanelView }) {
	const openRules = useOpenRules();
	useEffect(() => openRules(view), [openRules, view]);
	return null;
}
