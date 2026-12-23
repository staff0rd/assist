import type { PreviewDecisionFields } from "./PreviewDecision";
import { toStartTarget } from "./toStartTarget";

export function toStartFields(
	msg: PreviewDecisionFields,
): Pick<PreviewDecisionFields, "autostart" | "startOn" | "startYolo"> {
	if (msg.autostart !== true) return { autostart: false };
	return {
		autostart: true,
		startOn: toStartTarget(msg.startOn),
		startYolo: typeof msg.startYolo === "boolean" ? msg.startYolo : undefined,
	};
}
