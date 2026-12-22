import type { ConversationEvent } from "../../../shared/harnessAdapters/types";

export type TitleScan = {
	filePath: string;
	offset: number;
	events: ConversationEvent[];
};
