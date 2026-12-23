import { HighLevelReviewActions } from "./HighLevelReviewActions";
import { HighLevelReviewQueue } from "./HighLevelReviewQueue";
import type { highLevelReviewHandlers } from "./highLevelReviewHandlers";
import type { useHighLevelReviewPane } from "./useHighLevelReviewPane";

type Pane = ReturnType<typeof useHighLevelReviewPane>;

export function HighLevelReviewFooter({
	pane: { payload, checklist, queue, sliced, nav },
	handlers,
}: {
	pane: Pane;
	handlers: Omit<ReturnType<typeof highLevelReviewHandlers>, "onClose">;
}) {
	return (
		<>
			<HighLevelReviewQueue
				queued={queue.queued}
				onRemove={queue.onRemove}
				onEdit={queue.onEdit}
			/>
			<HighLevelReviewActions
				failed={
					payload.checks.filter((check) => check.status === "fail").length
				}
				outstanding={checklist.outstanding}
				next={
					sliced ? { onNext: nav.onNext, disabled: !nav.hasNext } : undefined
				}
				{...handlers}
			/>
		</>
	);
}
