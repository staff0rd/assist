import type { usePreviewCommentSender } from "../usePreviewCommentSender";

export type CriterionCommentSender = Pick<
	ReturnType<typeof usePreviewCommentSender>,
	"onCriterionComment" | "unavailable"
>;
