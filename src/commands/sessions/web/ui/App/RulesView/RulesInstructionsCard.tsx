import type { AdvicePayload } from "../../../../../advise/AdvicePayload";
import { payloadBudget } from "./payloadBudget";
import { SessionInstructionsCard } from "./SessionInstructionsCard";
import { shorteningAction } from "./shorteningAction";
import type { RuleComments } from "./useRuleComments";

type Props = { payload: AdvicePayload | undefined; comments: RuleComments };

export function RulesInstructionsCard({ payload, comments }: Props) {
	if (!payload) return null;
	return (
		<SessionInstructionsCard
			budget={payloadBudget(payload)}
			shortening={shorteningAction(comments, payload)}
		/>
	);
}
