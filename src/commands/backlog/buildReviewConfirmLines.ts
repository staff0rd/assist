import { manualCheckConfirmLines } from "./manualCheckConfirmLines";
import { yoloManualCheckLine } from "./yoloManualCheckLine";

export function buildReviewConfirmLines(yolo: boolean): string[] {
	return yolo ? [yoloManualCheckLine] : manualCheckConfirmLines;
}
