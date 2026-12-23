import { criteriaPaneActions } from "./usePrPane/criteriaPaneActions";
import type { PrPaneOptions } from "./PrPaneOptions";
import { useAlsoToChannel } from "./usePrPane/useAlsoToChannel";
import { usePaneComments } from "./usePrPane/usePaneComments";
import { usePaneScreenshots } from "./usePrPane/usePaneScreenshots";
import { usePrDecision } from "./usePrPane/usePrDecision";
import { useEditableBody } from "./usePrPane/useEditableBody";

export function usePrPane(options: PrPaneOptions) {
	const { requestId, sessionId, isPr, chainDefaults } = options;
	const edit = useEditableBody(options.initialBody, options.editable);
	const comments = usePaneComments(
		requestId,
		options.supersedes,
		edit.collapse,
		options.locateComments,
	);
	const { decision: shotsForDecision, ...shots } = usePaneScreenshots(options);
	const { decideWithChannel, ...channel } = useAlsoToChannel(options);
	const decision = usePrDecision(
		requestId,
		sessionId,
		decideWithChannel,
		isPr,
		chainDefaults,
		shotsForDecision,
		edit.editedBody,
	);

	return {
		body: edit.body,
		previousBody: options.previousBody,
		...criteriaPaneActions(edit),
		...comments,
		onDecide: decision.onDecide,
		chain: decision.chain,
		setChain: decision.setChain,
		...channel,
		...shots,
	};
}
