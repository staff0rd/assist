import type { ActiveWindow } from "../../../shared/activeWindows";
import { readTranscriptUsage } from "../shared/transcriptUsage";
import type { Session } from "./createSession";
import { flushPhaseActiveMs } from "./flushPhaseActiveMs";
import { memoizeLoad } from "./memoizeLoad";
import { persistPhaseTokens } from "./persistPhaseTokens";
import { persistWindowTokens } from "./persistWindowTokens";
import { sessionBacklogPhase } from "./sessionBacklogPhase";

export function recordSessionUsage(
	sessions: Iterable<Session>,
	claudeSessionId: string,
	transcriptPath: string | undefined,
	usedPct: number | undefined,
	windows: ActiveWindow[],
): boolean {
	for (const session of sessions) {
		if (session.claudeSessionId !== claudeSessionId) continue;
		session.usedPct = usedPct;
		const phase = sessionBacklogPhase(session);
		const load = transcriptPath
			? memoizeLoad(() => readTranscriptUsage(transcriptPath))
			: undefined;
		if (phase && load)
			void persistPhaseTokens(
				phase.itemId,
				phase.phaseIdx,
				load,
				usedPct,
				windows,
			);
		if (load) void persistWindowTokens(load, windows);
		void flushPhaseActiveMs(session);
		return true;
	}
	return false;
}
