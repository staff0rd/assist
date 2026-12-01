import type { Migration } from "./Migration";

const sql = `
	ALTER TABLE usage_peaks ADD COLUMN IF NOT EXISTS cache_write_tokens BIGINT;
	ALTER TABLE usage_peaks ADD COLUMN IF NOT EXISTS cache_read_tokens BIGINT;
`;

export const migration0017UsagePeaksCacheTokens: Migration = {
	id: 17,
	name: "usage-peaks-cache-tokens",
	sql,
};
