import type { ToolInputField } from "../../../shared/harnessAdapters/types";
import type { ClosedPreview } from "./ClosedPreview";
import type { QuestionReply } from "./QuestionReply";

export type TranscriptMessage =
	| {
			role: "user";
			text: string;
			replies?: QuestionReply[];
			sent?: string;
			uuid?: string;
			rewindTo?: string;
	  }
	| { role: "assistant"; text: string }
	| {
			role: "tool";
			tool: string;
			target: string;
			description?: string;
			label?: string;
			fields?: ToolInputField[];
			resultUrl?: string;
	  }
	| { role: "shell"; command: string; stdout: string; stderr: string }
	| { role: "compaction"; text: string }
	| { role: "interrupt" }
	| { role: "restart"; killed: number }
	| ({ role: "closed" } & ClosedPreview);
