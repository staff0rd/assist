import { eq } from "drizzle-orm";
import type { Db } from "../../shared/db/Db";
import { items } from "../../shared/db/schema";
import { loadRelations } from "./loadRelations";
import { rowToItem } from "./rowToItem";
import type { BacklogItem } from "./types";

/**
 * Load a single item and its relations, or `undefined` if it does not exist.
 * Relations are fetched with the same batched queries as {@link ./loadAllItems},
 * scoped to this one id and issued alongside the item row, so the whole load is
 * a single round-trip, never the whole backlog.
 */
export async function loadItem(
	orm: Db,
	id: number,
): Promise<BacklogItem | undefined> {
	const [[row], rel] = await Promise.all([
		orm.select().from(items).where(eq(items.id, id)),
		loadRelations(orm, [id], { includeUsage: true, includeGitRefs: true }),
	]);
	return row ? rowToItem(row, rel) : undefined;
}
