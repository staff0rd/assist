import {
	bigint,
	doublePrecision,
	integer,
	pgTable,
	primaryKey,
	text,
} from "drizzle-orm/pg-core";

export const phaseUsage = pgTable(
	"phase_usage",
	{
		itemId: integer("item_id").notNull(),
		phaseIdx: integer("phase_idx").notNull(),
		tokensUp: bigint("tokens_up", { mode: "number" }).notNull().default(0),
		tokensDown: bigint("tokens_down", { mode: "number" }).notNull().default(0),
		activeMs: bigint("active_ms", { mode: "number" }).notNull().default(0),
		peakContextPct: doublePrecision("peak_context_pct").notNull().default(0),
		cacheWriteTokens: bigint("cache_write_tokens", { mode: "number" }),
		cacheReadTokens: bigint("cache_read_tokens", { mode: "number" }),
		costUsd: doublePrecision("cost_usd"),
		lastTotalIn: bigint("last_total_in", { mode: "number" }),
		lastTotalOut: bigint("last_total_out", { mode: "number" }),
		claudeSessionId: text("claude_session_id"),
	},
	(t) => [primaryKey({ columns: [t.itemId, t.phaseIdx] })],
);
