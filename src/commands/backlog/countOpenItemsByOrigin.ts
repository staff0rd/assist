import { and, ne, notInArray, sql } from "drizzle-orm";
import type { Db } from "../../shared/db/Db";
import { items } from "../../shared/db/schema";
import { completedStatuses } from "./completedStatuses";

export async function countOpenItemsByOrigin(
	orm: Db,
): Promise<Map<string, number>> {
	const rows = await orm
		.select({ origin: items.origin, count: sql<number>`count(*)::int` })
		.from(items)
		.where(
			and(
				ne(items.origin, ""),
				notInArray(items.status, [...completedStatuses]),
			),
		)
		.groupBy(items.origin);
	return new Map(rows.map((r) => [r.origin, Number(r.count)]));
}
