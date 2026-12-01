import { criteriaPaneActions } from "./usePrPane/criteriaPaneActions";
import type { PrPaneOptions } from "./PrPaneOptions";
import { usePaneComments } from "./usePrPane/usePaneComments";
import { usePaneScreenshots } from "./usePrPane/usePaneScreenshots";
import { usePrDecision } from "./usePrPane/usePrDecision";
import { useEditableBody } from "./usePrPane/useEditableBody";
import { usePaneIssueType } from "./usePrPane/usePaneIssueType";
import { withIssueType } from "./usePrPane/withIssueType";

export function usePrPane(options: PrPaneOptions) {
	const { requestId, sessionId, onDecision, isPr, chainDefaults } = options;
	const edit = useEditableBody(options.initialBody, options.editable);
	const comments = usePaneComments(
		requestId,
		options.supersedes,
		edit.collapse,
	);
	const { decision: shotsForDecision, ...shots } = usePaneScreenshots(options);
	const issueType = usePaneIssueType(options.issueTypes);
	const decision = usePrDecision(
		requestId,
		sessionId,
		withIssueType(onDecision, issueType),
		isPr,
		chainDefaults,
		shotsForDecision,
		edit.editedBody,
	);

	return {
		body: edit.body,
		...criteriaPaneActions(edit),
		...comments,
		onDecide: decision.onDecide,
		chain: decision.chain,
		setChain: decision.setChain,
		issueType,
		...shots,
	};
}
