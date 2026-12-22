import { useState } from "react";
import type { RuleChange } from "../../../../../rules/types";
import type { RuleActions } from "./RuleActions";
import type { RuleRowMode } from "./RuleRowForm";

export function useRuleRowMode(onPropose: RuleActions["onPropose"]) {
	const [mode, setMode] = useState<RuleRowMode>();
	const close = () => setMode(undefined);
	const propose = async (change: RuleChange) => {
		const failure = await onPropose(change);
		if (!failure) close();
		return failure;
	};
	return { mode, setMode, close, propose };
}
