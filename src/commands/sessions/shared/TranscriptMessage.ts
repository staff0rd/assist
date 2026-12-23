import type { ToolInputField } from "../../../shared/harnessAdapters/types";
import type { ClosedPreview } from "./ClosedPreview";

export type TranscriptMessage =
	| {
			role: "user";
			text: string;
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
