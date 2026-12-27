import {
	CHECK_NOTE_KEY,
	CHECK_RESULT_KEY,
} from "../shared/askCheckInputSchema";
import type { PreviewDecision } from "../shared/PreviewDecision";
import type { DecideOptions } from "./DecideOptions";
import { noteOf } from "./noteOf";

export function checkDecision(options: DecideOptions): PreviewDecision {
	const note = noteOf(options.approve ?? options.reject);
	return {
		decision: "approve",
		answers: {
			[CHECK_RESULT_KEY]: options.approve ? "works" : "doesn't work",
			...(note ? { [CHECK_NOTE_KEY]: note } : {}),
		},
	};
}
