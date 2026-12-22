import { awaitsQuestionAnswer } from "../../commands/sessions/shared/awaitsQuestionAnswer";
import { deriveTranscriptStatus } from "../../commands/sessions/shared/deriveTranscriptStatus";
import {
	findTranscriptPathSync,
	projectDirForCwd,
} from "../../commands/sessions/shared/findTranscriptPathSync";
import { transcriptTailFingerprint } from "../../commands/sessions/shared/transcriptTailFingerprint";
import { claudeArtifactResultUrls } from "./claudeArtifactResultUrls";
import { claudeEntryEvents } from "./claudeEntryEvents";
import { claudeRewindPoints } from "./claudeRewindPoints";
import { claudeUnrecognisedShapes } from "./claudeUnrecognisedShapes";
import type { ConversationReader } from "./types";

const EVENT_RECORD = /"type":"(?:user|assistant|queued_command)"/;

export const claudeConversationReader: ConversationReader = {
	headBytes: 65_536,
	locate: ({ cwd, claudeSessionId }) =>
		cwd && claudeSessionId
			? findTranscriptPathSync(cwd, claudeSessionId)
			: null,
	watchTarget: ({ cwd, claudeSessionId }) =>
		cwd && claudeSessionId
			? { dir: projectDirForCwd(cwd), file: `${claudeSessionId}.jsonl` }
			: null,
	mayHoldEvents: (line) => EVENT_RECORD.test(line),
	events: (entries) => {
		const resultUrls = claudeArtifactResultUrls(entries);
		const withRewindPoint = claudeRewindPoints(entries);
		return entries.flatMap((entry) =>
			withRewindPoint(entry, claudeEntryEvents(entry, resultUrls)),
		);
	},
	lifecycle: (entries, options) => ({
		status: deriveTranscriptStatus(entries, options),
		asking: awaitsQuestionAnswer(entries),
	}),
	fingerprint: transcriptTailFingerprint,
	unrecognised: claudeUnrecognisedShapes,
};
