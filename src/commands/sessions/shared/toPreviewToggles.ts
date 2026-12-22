import type { PreviewDecisionFields } from "./PreviewDecision";

type PreviewToggleFields = Pick<
	PreviewDecisionFields,
	"reviewAfter" | "announceAfter" | "draft" | "autoMerge" | "alsoToChannel"
>;

export function toPreviewToggles(
	msg: PreviewToggleFields,
): PreviewToggleFields {
	return {
		reviewAfter: msg.reviewAfter === true,
		announceAfter: msg.announceAfter === true,
		draft: typeof msg.draft === "boolean" ? msg.draft : undefined,
		autoMerge: msg.autoMerge === true,
		alsoToChannel:
			typeof msg.alsoToChannel === "boolean" ? msg.alsoToChannel : undefined,
	};
}
