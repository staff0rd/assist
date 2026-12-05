import { getDb } from "../../../../../shared/db/getDb";
import {
	type IdleCompactionRow,
	recordIdleCompaction,
} from "../../../../../shared/db/recordIdleCompaction";
import { loadConfig } from "../../../../../shared/loadConfig";
import { daemonLog } from "../../daemonLog";

export async function persistIdleCompaction(
	row: IdleCompactionRow,
): Promise<void> {
	try {
		if (!process.env.ASSIST_DATABASE_URL && !loadConfig().database.url) return;
		await recordIdleCompaction(await getDb(), row);
	} catch (error) {
		daemonLog(
			`session ${row.sessionId} idle compaction persist failed: ${String(error)}`,
		);
	}
}
