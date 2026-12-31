import { type Column, type SQL, sql } from "drizzle-orm";
import { phaseHasTokens } from "./phaseHasTokens";

// why: null + n is null, so a phase whose earlier tokens lack the figure never
// shows a partial one as if it were complete.
export function addToRecorded(column: Column, added: SQL): SQL {
	return sql`case when ${phaseHasTokens()} then ${column} + ${added} else ${added} end`;
}
