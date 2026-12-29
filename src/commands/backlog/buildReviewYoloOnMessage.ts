import { yoloCompletionRuleLines } from "./yoloCompletionRuleLines";
import { yoloManualCheckLine } from "./yoloManualCheckLine";

export function buildReviewYoloOnMessage(): string {
	return [
		"The user switched yolo mode on for this Review. Yolo mode is now the completion instruction, replacing the completion rule in your Review instructions — read carefully:",
		"- Finish checking every acceptance criterion.",
		`- ${yoloManualCheckLine}`,
		...yoloCompletionRuleLines(),
		"- The completion steps are the ones listed in your Review instructions (/commit, then done and phase-done).",
	].join("\n");
}
