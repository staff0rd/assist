import type { Session } from "./createSession";
import type { PersistedSession } from "./persistedSessionSchema";
import { persistedOpenPreviews } from "./persistedOpenPreviews";
import { updateOutputTail } from "./updateOutputTail";

export function toPersistedSession(session: Session): PersistedSession {
	return {
		id: session.id,
		name: session.name,
		title: session.title,
		generatedTitle: session.generatedTitle,
		subtitle: session.subtitle,
		commandType: session.commandType,
		harness: session.harness,
		status: session.status,
		error: session.error,
		cwd: session.cwd ?? process.cwd(),
		startedAt: session.startedAt,
		runningMs: accumulatedRunningMs(session),
		claudeSessionId: session.claudeSessionId,
		harnessSessionId: session.harnessSessionId,
		initialPrompt: session.initialPrompt,
		runName: session.runName,
		runArgs: session.runArgs,
		assistArgs: session.assistArgs,
		activity: session.activity,
		starred: session.starred,
		leftovers: session.leftovers,
		pendingWrapUp: session.pendingWrapUp,
		divergenceEscalation: session.divergenceEscalation,
		design: session.design,
		auto: session.auto,
		model: session.model,
		autoAdvance: session.autoAdvance,
		autoApprove: session.autoApprove,
		yolo: session.yolo,
		autopilot: session.autopilot,
		reviewStarted: session.reviewStarted,
		highLevelReviewHead: session.highLevelReviewHead,
		launchedFrom: session.launchedFrom,
		pendingPrompts: session.pendingPrompts,
		pendingDeferredResults: session.pendingDeferredResults,
		deferredCommands: session.deferredCommands,
		openPreviews: persistedOpenPreviews(session),
		interrupted: session.interrupted,
		undurable: session.undurable,
		awaitingSeed: session.awaitingSeed,
		output: updateOutputTail(session),
	};
}

/* why: persistence runs on every broadcast, while a session is still running and
 * its current stretch is not yet folded into runningMs. Fold the in-flight stretch
 * in here so the saved total is accurate at any moment; restore stamps a fresh
 * runningSince, so daemon-down time is never counted. */
function accumulatedRunningMs(session: Session): number {
	return session.runningSince != null
		? session.runningMs + Date.now() - session.runningSince
		: session.runningMs;
}
