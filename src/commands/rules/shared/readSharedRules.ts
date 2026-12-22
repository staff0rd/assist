import { getDb } from "../../../shared/db/getDb";
import { readUserConfig } from "../../../shared/db/readUserConfig";
import type { SharedRule } from "../../../shared/types";
import { sharedRulesOf } from "./sharedRulesOf";

export async function readSharedRules(): Promise<SharedRule[]> {
	return sharedRulesOf(await readUserConfig(await getDb()));
}
