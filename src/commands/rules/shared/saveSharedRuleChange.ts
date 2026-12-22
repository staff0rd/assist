import { getDb } from "../../../shared/db/getDb";
import { updateUserConfig } from "../../../shared/db/updateUserConfig";
import { refreshRepoConfigCache } from "../../../shared/refreshRepoConfigCache";
import { validateConfig } from "../../config/validateConfig";
import { replaceSharedRule } from "./replaceSharedRule";
import type { SharedRuleChange } from "./SharedRuleChange";
import { sharedRulesOf } from "./sharedRulesOf";

export async function saveSharedRuleChange(
	change: SharedRuleChange,
): Promise<void> {
	const orm = await getDb();
	const outcome = await updateUserConfig(orm, (current) => {
		const sharedRules = replaceSharedRule(sharedRulesOf(current), change);
		const config = { ...current, sharedRules };
		const validation = validateConfig(config, "sharedRules");
		return validation.ok ? { ok: true, config, result: undefined } : validation;
	});
	if (!outcome.ok) throw new Error(outcome.errors.join("\n"));
	await refreshRepoConfigCache(orm);
}
