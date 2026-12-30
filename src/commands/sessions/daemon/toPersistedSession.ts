import type { Session } from "./createSession";
import type { PersistedSession } from "./persistedSessionSchema";
import { persistedPreviewState } from "./persistedPreviewState";
import { updateOutputTail } from "./updateOutputTail";
import { accumulatedRunningMs } from "./accumulatedRunningMs";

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
		reportedModel: session.reportedModel,
		autoAdvance: session.autoAdvance,
		autoApprove: session.autoApprove,
		yolo: session.yolo,
		yoloSwitchedOff: session.yoloSwitchedOff,
		autopilot: session.autopilot,
		reviewStarted: session.reviewStarted,
		launchedFrom: session.launchedFrom,
		pendingPrompts: session.pendingPrompts,
		...persistedPreviewState(session),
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
