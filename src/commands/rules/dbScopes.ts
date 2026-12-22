import { getDb } from "../../shared/db/getDb";
import { readUserConfig } from "../../shared/db/readUserConfig";
import { resolveSharedRepoBlock } from "../config/resolveSharedRepoBlock";
import { adviceRulesOf } from "./adviceRulesOf";
import { sharedRulesOf } from "./shared/sharedRulesOf";
import { sharedRulesReaching } from "./shared/sharedRulesReaching";
import type { RuleScope } from "./types";

export async function dbScopes(cwd: string): Promise<RuleScope[]> {
	const shared: RuleScope = {
		id: "shared",
		kind: "shared",
		name: "Chosen repos",
		depth: 0,
		rules: [],
	};
	const userDb: RuleScope = {
		id: "user-db",
		kind: "user-db",
		name: "User (db)",
		depth: 0,
		rules: [],
	};
	const repoDb: RuleScope = {
		id: "repo-db",
		kind: "repo-db",
		name: "Repo (db)",
		depth: 0,
		rules: [],
	};
	try {
		const orm = await getDb();
		const { label, block } = await resolveSharedRepoBlock(orm, undefined, cwd);
		const userConfig = await readUserConfig(orm);
		return [
			{ ...shared, rules: sharedRulesReaching(sharedRulesOf(userConfig), cwd) },
			{ ...repoDb, label, rules: adviceRulesOf(block) },
			{ ...userDb, rules: adviceRulesOf(userConfig) },
		];
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		return [
			{ ...shared, error: message },
			{ ...repoDb, error: message },
			{ ...userDb, error: message },
		];
	}
}
