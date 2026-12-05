import {
	bigint,
	boolean,
	index,
	integer,
	pgTable,
	text,
	timestamp,
} from "drizzle-orm/pg-core";

export const idleCompactions = pgTable(
	"idle_compactions",
	{
		id: integer().generatedByDefaultAsIdentity().primaryKey(),
		sessionId: text("session_id").notNull(),
		conversationId: text("conversation_id"),
		triggeredAt: timestamp("triggered_at", { withTimezone: true }).notNull(),
		idleMs: bigint("idle_ms", { mode: "number" }).notNull(),
		durationMs: bigint("duration_ms", { mode: "number" }).notNull(),
		contextTokensBefore: bigint("context_tokens_before", {
			mode: "number",
		}).notNull(),
		cacheReadTokens: bigint("cache_read_tokens", { mode: "number" }).notNull(),
		cacheCreationTokens: bigint("cache_creation_tokens", {
			mode: "number",
		}).notNull(),
		withinTtl: boolean("within_ttl").notNull(),
	},
	(t) => [index("idle_compactions_triggered_at_idx").on(t.triggeredAt)],
);
