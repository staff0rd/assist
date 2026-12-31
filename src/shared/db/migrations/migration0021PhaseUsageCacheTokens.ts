import type { Migration } from "./Migration";

const sql = `
	ALTER TABLE phase_usage ADD COLUMN IF NOT EXISTS cache_write_tokens BIGINT;
	ALTER TABLE phase_usage ADD COLUMN IF NOT EXISTS cache_read_tokens BIGINT;
`;

export const migration0021PhaseUsageCacheTokens: Migration = {
	id: 21,
	name: "phase-usage-cache-tokens",
	sql,
};
