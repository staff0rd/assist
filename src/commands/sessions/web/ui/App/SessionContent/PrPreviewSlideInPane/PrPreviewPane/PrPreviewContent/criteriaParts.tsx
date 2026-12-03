import { AcceptanceCriteriaOutline } from "../../../../../AcceptanceCriteriaOutline";
import { CriteriaSectionButton } from "../../../../../CriteriaSectionButton";
import type { usePrPane } from "../usePrPane";
import type { CriterionCommentSender } from "./CriterionCommentSender";

export function criteriaParts(
	pane: ReturnType<typeof usePrPane>,
	sender: CriterionCommentSender | undefined,
) {
	const criteria = pane.criteria;
	if (!criteria) return { content: pane.body };
	const parts = { content: criteria.before, trailing: criteria.after };
	if (criteria.kind === "outline")
		return {
			...parts,
			control: (
				<AcceptanceCriteriaOutline
					items={criteria.items}
					onChange={pane.onCriteriaChange}
					onComment={sender?.onCriterionComment}
					commentUnavailable={sender?.unavailable}
				/>
			),
		};
	return {
		...parts,
		control: (
			<CriteriaSectionButton
				kind={criteria.kind}
				onClick={
					criteria.kind === "insert"
						? pane.onCriteriaInsert
						: pane.onCriteriaConvert
				}
			/>
		),
	};
}
