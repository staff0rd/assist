import type { ActiveWindow } from "../../../shared/activeWindows";
import { getDb } from "../../../shared/db/getDb";
import type { ResponseUsage } from "../../../shared/db/recordPhaseTranscriptUsage";
import { recordWindowUsage } from "../../../shared/db/recordWindowUsage";
import { loadConfig } from "../../../shared/loadConfig";
import { daemonLog } from "./daemonLog";

export async function persistWindowTokens(
	loadResponses: () => Promise<ResponseUsage[]>,
	windows: ActiveWindow[],
): Promise<void> {
	if (windows.length === 0) return;
	try {
		if (!process.env.ASSIST_DATABASE_URL && !loadConfig().database.url) return;
		const responses = await loadResponses();
		if (responses.length === 0) return;
		await recordWindowUsage(await getDb(), windows, responses);
	} catch (error) {
		daemonLog(`window-tokens persist failed: ${String(error)}`);
	}
}
