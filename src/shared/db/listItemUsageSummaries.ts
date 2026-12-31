import { eq } from "drizzle-orm";
import type { Db } from "./Db";
import { itemUsageColumns } from "./itemUsageColumns";
import { itemUsageOrderBy } from "./itemUsageOrderBy";
import { type ItemUsageFilter, itemUsageWhere } from "./itemUsageWhere";
import { lastPhaseActivity } from "./lastPhaseActivity";
import type { ItemUsageSort } from "./parseItemUsageSort";
import { phaseUsageTotals } from "./phaseUsageTotals";
import { planPhaseCounts } from "./planPhaseCounts";
import { items } from "./schema";
import {
	type ItemUsageSummaryRow,
	toItemUsageSummary,
} from "./toItemUsageSummary";

type ListItemUsageSummariesOptions = ItemUsageFilter & {
	limit?: number;
	offset?: number;
	sort?: ItemUsageSort;
};

export async function listItemUsageSummaries(
	db: Db,
	options?: ListItemUsageSummariesOptions,
): Promise<ItemUsageSummaryRow[]> {
	const totals = phaseUsageTotals(db);
	const planned = planPhaseCounts(db);
	const lastPhase = lastPhaseActivity(db);
	const joins = { totals, planned, lastPhase };
	const query = db
		.select(itemUsageColumns(joins))
		.from(items)
		.innerJoin(totals, eq(totals.itemId, items.id))
		.leftJoin(planned, eq(planned.itemId, items.id))
		.leftJoin(lastPhase, eq(lastPhase.itemId, items.id))
		.where(itemUsageWhere(options))
		.orderBy(...itemUsageOrderBy(joins, options?.sort));
	const rows =
		options?.limit === undefined
			? await query
			: await query.limit(options.limit).offset(options.offset ?? 0);
	return rows.map(toItemUsageSummary);
}
