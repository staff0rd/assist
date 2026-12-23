import type { PrDecisionDetails } from "../../PrDecisionDetails";
import { miroDecisionDetails } from "./miroDecisionDetails";

export function closedPreviewDetails(): PrDecisionDetails {
	return { ...miroDecisionDetails(), dismissed: true };
}
