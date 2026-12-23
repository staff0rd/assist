import { AcceptanceCriteriaOutline } from "../../../../../AcceptanceCriteriaOutline";
import type { CriteriaOutlineDiff } from "../../../../../AcceptanceCriteriaOutline/CriteriaOutlineDiff";
import { CriteriaSectionButton } from "../../../../../CriteriaSectionButton";
import type { usePrPane } from "../usePrPane";
import type { CriterionCommentSender } from "./CriterionCommentSender";

export function criteriaControl(
	pane: ReturnType<typeof usePrPane>,
	sender: CriterionCommentSender | undefined,
	diff: CriteriaOutlineDiff | undefined,
) {
	const criteria = pane.criteria;
	if (!criteria) return undefined;
	if (criteria.kind === "outline")
		return (
			<AcceptanceCriteriaOutline
				items={criteria.items}
				onChange={pane.onCriteriaChange}
				onComment={sender?.onCriterionComment}
				commentUnavailable={sender?.unavailable}
				diff={diff}
			/>
		);
	return (
		<CriteriaSectionButton
			kind={criteria.kind}
			onClick={
				criteria.kind === "insert"
					? pane.onCriteriaInsert
					: pane.onCriteriaConvert
			}
		/>
	);
}
