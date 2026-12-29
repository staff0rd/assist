import { explicitCompletionRuleLines } from "./explicitCompletionRuleLines";
import { manualCheckConfirmLines } from "./manualCheckConfirmLines";

export function buildReviewYoloOffMessage(): string {
	return [
		"The user switched yolo mode off for this Review. Yolo mode is no longer the completion instruction; this replaces any earlier yolo completion rule — read carefully:",
		"- Do not complete the item until the user explicitly tells you to.",
		`- ${manualCheckConfirmLines.join(" ")}`,
		...explicitCompletionRuleLines(),
		"- The completion steps are the ones listed in your Review instructions (/commit, then done and phase-done); run them only after that explicit instruction.",
	].join("\n");
}
