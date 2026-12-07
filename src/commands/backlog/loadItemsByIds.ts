import { inArray } from "drizzle-orm";
import type { Db } from "../../shared/db/Db";
import { items } from "../../shared/db/schema";
import { loadRelations } from "./loadRelations";
import { rowToItem } from "./rowToItem";
import type { BacklogItem } from "./types";

export async function loadItemsByIds(
	orm: Db,
	ids: number[],
): Promise<Map<number, BacklogItem>> {
	const unique = [...new Set(ids)];
	if (unique.length === 0) return new Map();
	const [rows, rel] = await Promise.all([
		orm.select().from(items).where(inArray(items.id, unique)),
		loadRelations(orm, unique, { includeUsage: true, includeGitRefs: true }),
	]);
	return new Map(rows.map((row) => [row.id, rowToItem(row, rel)]));
}
