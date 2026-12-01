import type { PreviewDecisionFields } from "./PreviewDecision";
import { toStartTarget } from "./toStartTarget";

export function toAutostartFields(
	msg: Pick<PreviewDecisionFields, "autostart" | "startOn" | "startYolo">,
): Pick<PreviewDecisionFields, "autostart" | "startOn" | "startYolo"> {
	const autostart = msg.autostart === true;
	return {
		autostart,
		startOn: autostart ? toStartTarget(msg.startOn) : undefined,
		startYolo: autostart && msg.startYolo === true,
	};
}
