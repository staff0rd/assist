import type { RuleEntry, RuleScope } from "../../../../../rules/types";
import type { RuleActions } from "./RuleActions";

export type RuleRowProps = {
	rule: RuleEntry;
	scope: RuleScope;
	pattern: RegExp | undefined;
	actions: RuleActions;
	open: boolean;
	onToggle: () => void;
};
