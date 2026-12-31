import { type SQL, sql } from "drizzle-orm";
import { phaseUsage } from "./schema";

export function phaseHasTokens(): SQL {
	return sql`(${phaseUsage.tokensUp} > 0 or ${phaseUsage.tokensDown} > 0 or ${phaseUsage.cacheWriteTokens} is not null or ${phaseUsage.cacheReadTokens} is not null)`;
}
