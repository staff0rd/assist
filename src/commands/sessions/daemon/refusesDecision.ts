import { browserAnswerIn } from "../shared/browserAnswerIn";
import type { PrPreview } from "../shared/SessionInfoBase";

// why: `assist sessions`, yolo and autopilot send a plain approve or reject, never the pane's own answer
export function refusesDecision(
	{ kind }: PrPreview,
	d: Record<string, unknown>,
): boolean {
	if (kind !== "browser-request" || d.dismissed === true) return false;
	return (
		d.yolo === true ||
		d.autopilot === true ||
		browserAnswerIn(d.answers) === undefined
	);
}
