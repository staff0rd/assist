import type { Db } from "./Db";
import { idleCompactions } from "./idleCompactions";

export type IdleCompactionRow = Omit<typeof idleCompactions.$inferInsert, "id">;

export async function recordIdleCompaction(
	db: Db,
	row: IdleCompactionRow,
): Promise<void> {
	await db.insert(idleCompactions).values(row);
}
