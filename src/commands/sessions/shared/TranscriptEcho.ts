import type { ClosedPreview } from "./ClosedPreview";
import type { QuestionReply } from "./QuestionReply";

export type TranscriptEcho = {
	at: string;
	command: string;
	text: string;
	/** The reference of the preview this reply decided. */
	ref?: string;
	replies?: QuestionReply[];
	closed?: ClosedPreview;
};
