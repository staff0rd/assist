import { browserAnswerIn } from "../shared/browserAnswerIn";
import { parseBrowserRequestBody } from "../shared/parseBrowserRequestBody";
import type { PrPreview } from "../shared/SessionInfoBase";

// why: `assist sessions`, yolo and autopilot send a plain approve or reject, never the pane's own answer
export function refusesDecision(
	{ kind, body }: PrPreview,
	d: Record<string, unknown>,
): boolean {
	if (kind !== "browser-request" || d.dismissed === true) return false;
	const answer = browserAnswerIn(d.answers);
	if (d.yolo === true || d.autopilot === true || answer === undefined)
		return true;
	// why: signing in takes the details, which never come this way, so all a decision can do is decline
	return answer !== "deny" && !!parseBrowserRequestBody(body)?.signin;
}
