import { eq } from "drizzle-orm";
import type { BacklogDatabase } from "../../shared/db/Db";
import { items } from "../../shared/db/schema";
import { serializeManualChecks } from "./serializeManualChecks";

export function setManualChecks(
	db: BacklogDatabase,
	itemId: number,
	checks: string[],
) {
	return db
		.update(items)
		.set({ manualChecks: serializeManualChecks(checks) })
		.where(eq(items.id, itemId));
}
