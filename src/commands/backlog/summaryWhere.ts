import { and, eq, inArray } from "drizzle-orm";
import { items } from "../../shared/db/items";
import type { BacklogStatus } from "./types";

export type SummaryFilter = {
	statuses?: readonly BacklogStatus[];
	ids?: readonly number[];
};

export function summaryWhere(
	origin: string | undefined,
	filter: SummaryFilter,
) {
	return and(
		origin === undefined ? undefined : eq(items.origin, origin),
		filter.statuses ? inArray(items.status, [...filter.statuses]) : undefined,
		filter.ids ? inArray(items.id, [...filter.ids]) : undefined,
	);
}
