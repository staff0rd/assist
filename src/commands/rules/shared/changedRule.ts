import type { SharedRule } from "../../../shared/types";
import type { SharedRuleChange } from "./SharedRuleChange";

export function changedRule(change: SharedRuleChange): SharedRule {
	return change.before ? (change.after ?? change.before) : change.after;
}
