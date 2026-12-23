import type { ClosedPreview } from "./ClosedPreview";
import type { QuestionReply } from "./QuestionReply";

export type TranscriptEcho = {
	at: string;
	command: string;
	text: string;
	replies?: QuestionReply[];
	closed?: ClosedPreview;
};
