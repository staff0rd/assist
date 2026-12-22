import { findRepoRoot } from "../../shared/findRepoRoot";
import { loadGlobalConfigRaw } from "../../shared/loadConfig";
import { getGlobalConfigPath } from "../../shared/loadConfigFrom";
import { globalConfigFileLabel } from "../config/globalConfigFileLabel";
import { adviceRulesOf } from "./adviceRulesOf";
import { claudeMdRuleScopes } from "./claudeMdRuleScopes";
import type { RuleScope } from "./types";
import { dbScopes } from "./dbScopes";

export async function readRuleScopes(
	cwd: string,
	globalConfigPath: string = getGlobalConfigPath(),
): Promise<RuleScope[]> {
	const [shared, repoDb, userDb] = await dbScopes(cwd);
	const userNode: RuleScope = {
		id: "user-node",
		kind: "user-node",
		name: "User (node)",
		label: globalConfigFileLabel(globalConfigPath),
		depth: 0,
		rules: adviceRulesOf(loadGlobalConfigRaw(globalConfigPath)),
	};
	return [
		shared,
		repoDb,
		...claudeMdRuleScopes(findRepoRoot(cwd) ?? cwd),
		userDb,
		userNode,
	];
}
