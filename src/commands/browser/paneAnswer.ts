import type { PromptAnswer } from "../extension/browserLink/types";
import { browserAnswerIn } from "../sessions/shared/browserAnswerIn";
import type { PreviewOutcome } from "../sessions/shared/PreviewOutcome";

/** Undefined when the pane was replaced, which answers nothing. */
export function paneAnswer(outcome: PreviewOutcome): PromptAnswer | undefined {
	if (outcome === "superseded" || "pendingPreview" in outcome) return undefined;
	if (outcome.dismissed) return "close";
	return browserAnswerIn(outcome.answers) ?? "close";
}
