import type { Migration } from "./Migration";

const sql = `
	CREATE TABLE IF NOT EXISTS window_usage_messages (
		"window" TEXT NOT NULL,
		message_id TEXT NOT NULL,
		PRIMARY KEY ("window", message_id)
	);
`;

export const migration0016WindowUsageMessages: Migration = {
	id: 16,
	name: "window-usage-messages",
	sql,
};
