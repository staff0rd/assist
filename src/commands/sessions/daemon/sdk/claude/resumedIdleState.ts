import type { Query } from "@anthropic-ai/claude-agent-sdk";
import { findSessionJsonlPath } from "../../../shared/findSessionJsonlPath";
import { daemonLog } from "../../daemonLog";
import {
	type ResumedIdle,
	readLastTurnEnd,
} from "../idleCompaction/readLastTurnEnd";

/* why: a restored session runs no turn until the user returns, so its idle
 * clock and context are read from the transcript and the resumed query. */
export async function resumedIdleState(
	label: string,
	messages: Query,
	resumeId: string,
): Promise<ResumedIdle | undefined> {
	try {
		await messages.initializationResult();
		const [usage, path] = await Promise.all([
			messages.getContextUsage({ detail: "summary" }),
			findSessionJsonlPath(resumeId),
		]);
		const lastTurnEnd = path ? await readLastTurnEnd(path) : undefined;
		if (lastTurnEnd === undefined) return undefined;
		return { tokens: usage.totalTokens, lastTurnEnd };
	} catch (error) {
		daemonLog(
			`${label} idle compaction resume state unavailable: ${error instanceof Error ? error.message : String(error)}`,
		);
		return undefined;
	}
}
