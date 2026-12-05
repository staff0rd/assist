import { getDb } from "../../../shared/db/getDb";
import { idleCompactionStats } from "../../../shared/db/idleCompactionStats";
import { formatIdleCompactionStats } from "./formatIdleCompactionStats";

export async function idleCompactions(): Promise<void> {
	console.log(
		formatIdleCompactionStats(await idleCompactionStats(await getDb())),
	);
}
