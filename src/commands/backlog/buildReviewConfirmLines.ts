import { yoloManualCheckLine } from "./yoloManualCheckLine";

export function buildReviewConfirmLines(yolo: boolean): string[] {
	if (yolo) {
		return [yoloManualCheckLine];
	}
	return [
		"After all criteria pass, ask the user to confirm any manual checks",
		"(e.g. end-to-end behaviour they need to verify themselves).",
		"Wait for the user to confirm before proceeding.",
	];
}
