import type { ActiveWindow } from "../../../shared/activeWindows";
import { getDb } from "../../../shared/db/getDb";
import { recordPhaseCycleContext } from "../../../shared/db/recordPhaseCycleContext";
import { recordPhasePeakContext } from "../../../shared/db/recordPhasePeakContext";
import {
	type ResponseUsage,
	recordPhaseTranscriptUsage,
} from "../../../shared/db/recordPhaseTranscriptUsage";
import { loadConfig } from "../../../shared/loadConfig";
import { daemonLog } from "./daemonLog";

/**
 * Best-effort persistence of a phase's token spend. Returns early when no
 * database is configured — so getDb never trips its process.exit — and
 * swallows+logs any write failure, so accounting can never crash the daemon.
 */
export async function persistPhaseTokens(
	itemId: number,
	phaseIdx: number,
	loadResponses: () => Promise<ResponseUsage[]>,
	usedPct: number | undefined,
	windows: ActiveWindow[],
): Promise<void> {
	try {
		if (!process.env.ASSIST_DATABASE_URL && !loadConfig().database.url) return;
		const db = await getDb();
		if (usedPct !== undefined) {
			await recordPhasePeakContext(db, itemId, phaseIdx, usedPct);
			for (const { window, resetsAt } of windows) {
				await recordPhaseCycleContext(
					db,
					itemId,
					phaseIdx,
					window,
					resetsAt,
					usedPct,
				);
			}
		}
		const responses = await loadResponses();
		if (responses.length === 0) return;
		const { unpricedModels } = await recordPhaseTranscriptUsage(
			db,
			itemId,
			phaseIdx,
			responses,
		);
		if (unpricedModels.length > 0)
			daemonLog(
				`phase cost not recorded for item ${itemId} phase ${phaseIdx + 1}: no known price for ${unpricedModels.join(", ")}`,
			);
	} catch (error) {
		daemonLog(`phase-tokens persist failed: ${String(error)}`);
	}
}
