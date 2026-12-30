import type { PersistedSession } from "./loadPersistedSessions";
import { restoredAutoAdvance } from "./restoredAutoAdvance";
import { restoredDeferredCommands } from "./restoredDeferredCommands";
import { restoredPreviewRanks } from "./restoredPreviewRanks";
import { restoredShows } from "./restoredShows";

export function restoreBase(id: string, persisted: PersistedSession) {
	const deferredCommands = restoredDeferredCommands(id, persisted);
	return {
		id,
		name: persisted.name,
		title: persisted.title,
		generatedTitle: persisted.generatedTitle,
		subtitle: persisted.subtitle,
		commandType: persisted.commandType,
		harness: persisted.harness,
		harnessSessionId: persisted.harnessSessionId,
		scrollback: "",
		cwd: persisted.cwd,
		assistArgs: persisted.assistArgs,
		initialPrompt: persisted.initialPrompt,
		starred: persisted.starred,
		leftovers: persisted.leftovers,
		pendingWrapUp: persisted.pendingWrapUp,
		divergenceEscalation: persisted.divergenceEscalation,
		design: persisted.design,
		auto: persisted.auto,
		model: persisted.model,
		reportedModel: persisted.reportedModel,
		autoAdvance: restoredAutoAdvance(id, persisted),
		autoApprove: persisted.autoApprove,
		yolo: persisted.yolo,
		yoloSwitchedOff: persisted.yoloSwitchedOff,
		autopilot: persisted.autopilot,
		reviewStarted: persisted.reviewStarted,
		highLevelReviewHead: persisted.highLevelReviewHead,
		keptNewSessionSettings: persisted.keptNewSessionSettings,
		launchedFrom: persisted.launchedFrom,
		pendingPrompts: persisted.pendingPrompts,
		pendingDeferredResults: persisted.pendingDeferredResults,
		closedPreviewNotes: persisted.closedPreviewNotes,
		deferredCommands,
		restoredPreviewRanks: restoredPreviewRanks(persisted, deferredCommands),
		openPreviewEntries: restoredShows(id, persisted),
	};
}
