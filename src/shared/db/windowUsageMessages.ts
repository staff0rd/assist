import { pgTable, primaryKey, text } from "drizzle-orm/pg-core";
import type { UsageWindowKey } from "../usageWindowKey";

export const windowUsageMessages = pgTable(
	"window_usage_messages",
	{
		window: text().$type<UsageWindowKey>().notNull(),
		messageId: text("message_id").notNull(),
	},
	(t) => [primaryKey({ columns: [t.window, t.messageId] })],
);
