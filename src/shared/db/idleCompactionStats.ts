import { sql } from "drizzle-orm";
import type { Db } from "./Db";
import { idleCompactions } from "./idleCompactions";

export type IdleCompactionStats = {
	count: number;
	p50DurationMs: number | null;
	p90DurationMs: number | null;
	withinTtl: number;
};

export async function idleCompactionStats(
	db: Db,
): Promise<IdleCompactionStats> {
	const [row] = await db
		.select({
			count: sql<number>`count(*)::int`,
			p50DurationMs: sql<
				number | null
			>`percentile_cont(0.5) within group (order by ${idleCompactions.durationMs})`,
			p90DurationMs: sql<
				number | null
			>`percentile_cont(0.9) within group (order by ${idleCompactions.durationMs})`,
			withinTtl: sql<number>`count(*) filter (where ${idleCompactions.withinTtl})::int`,
		})
		.from(idleCompactions);
	return {
		count: Number(row.count),
		p50DurationMs:
			row.p50DurationMs === null ? null : Number(row.p50DurationMs),
		p90DurationMs:
			row.p90DurationMs === null ? null : Number(row.p90DurationMs),
		withinTtl: Number(row.withinTtl),
	};
}
