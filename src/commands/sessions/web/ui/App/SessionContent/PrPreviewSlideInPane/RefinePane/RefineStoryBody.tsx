import type { RefineCriterionComments } from "./RefineCriterionComments";
import type { RefineFixActions } from "./RefineFixActions";
import type { RefineStoryActions } from "./RefineStoryActions";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { RefineStoryEdit } from "./RefineStoryEdit";
import { RefineStoryRead } from "./RefineStoryRead";
import type { RefineVerdictAction } from "./RefineVerdictAction";

export function RefineStoryBody({
	story,
	editing,
	actions,
	onChange,
	onVerdict,
	onFix,
	criterionComments,
}: {
	story: RefineStoryDraft;
	editing: boolean;
	actions: RefineStoryActions;
	onChange: (story: RefineStoryDraft) => void;
	onVerdict: RefineVerdictAction;
	onFix: RefineFixActions;
	criterionComments?: RefineCriterionComments;
}) {
	if (editing)
		return (
			<RefineStoryEdit
				story={story}
				onChange={onChange}
				onVerdict={onVerdict}
				onFix={onFix}
				comments={criterionComments}
			/>
		);
	return (
		<RefineStoryRead
			story={story}
			actions={story.removal === "closed" ? undefined : actions.criteria}
			onVerdict={onVerdict}
			onFix={onFix}
		/>
	);
}
