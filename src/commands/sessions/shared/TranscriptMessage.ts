import type { ToolInputField } from "../../../shared/harnessAdapters/types";
import type { BrowserResult } from "./BrowserResult";
import type { ClosedPreview } from "./ClosedPreview";
import type { QuestionReply } from "./QuestionReply";

export type TranscriptMessage =
	| {
			role: "user";
			/** Empty for a browser result the user did not answer in the pane. */
			text: string;
			result?: BrowserResult;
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
