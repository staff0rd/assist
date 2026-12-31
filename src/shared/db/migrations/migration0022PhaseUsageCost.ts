import type { Migration } from "./Migration";

const sql = `
	ALTER TABLE phase_usage ADD COLUMN IF NOT EXISTS cost_usd DOUBLE PRECISION;
`;

export const migration0022PhaseUsageCost: Migration = {
	id: 22,
	name: "phase-usage-cost",
	sql,
};
