import type { ClosedPreview } from "./ClosedPreview";

export type TranscriptEcho = {
	at: string;
	command: string;
	text: string;
	closed?: ClosedPreview;
};
