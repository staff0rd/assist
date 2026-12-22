import { applySharedRuleChange } from "./applySharedRuleChange";
import { findSharedRule } from "./findSharedRule";
import { readSharedRules } from "./readSharedRules";

export async function deleteSharedRule(title: string): Promise<void> {
	const rules = await readSharedRules();
	await applySharedRuleChange(rules, { before: findSharedRule(rules, title) });
}
