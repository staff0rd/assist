import { eq } from "drizzle-orm";
import type { BacklogDatabase } from "../../shared/db/Db";
import { items } from "../../shared/db/schema";
import { collectManualChecks } from "./collectManualChecks";
import { setManualChecks } from "./setManualChecks";

export async function appendManualChecks(
	db: BacklogDatabase,
	itemId: number,
	phases: { manualChecks?: string[] }[],
): Promise<void> {
	if (!phases.some((p) => p.manualChecks?.length)) return;
	const [row] = await db
		.select({ manualChecks: items.manualChecks })
		.from(items)
		.where(eq(items.id, itemId));
	const existing: string[] = row?.manualChecks
		? JSON.parse(row.manualChecks)
		: [];
	await setManualChecks(db, itemId, collectManualChecks(phases, existing));
}
