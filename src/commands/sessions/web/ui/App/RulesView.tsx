import type { SessionInfo } from "../types";
import { PageShell } from "./PageShell";
import { RulesGrid } from "./RulesView/RulesGrid";
import { RulesNotices } from "./RulesView/RulesNotices";
import { SessionInstructionsCard } from "./RulesView/SessionInstructionsCard";
import { payloadBudget } from "./RulesView/payloadBudget";
import { charsByScope } from "./RulesView/charsByScope";
import { useAdvicePayload } from "./RulesView/useAdvicePayload";
import { useRuleChangeFailure } from "./RulesView/useRuleChangeFailure";
import { useRuleChanges } from "./RulesView/useRuleChanges";
import { useRuleComments } from "./RulesView/useRuleComments";
import { useRuleScopes } from "./RulesView/useRuleScopes";
import { useRepoSelectionContext } from "../useRepoSelectionContext";
import { RulesHeader } from "./RulesView/RulesHeader";
import { useRuleFilter } from "./RulesView/useRuleFilter";

type Props = {
	sessions: SessionInfo[];
	cardId: string | null;
	sendInput: (sessionId: string, data: string) => void;
};

export function RulesView({ sessions, cardId, sendInput }: Props) {
	const { selectedCwd } = useRepoSelectionContext();
	const { scopes, loading, error, reload } = useRuleScopes(selectedCwd);
	const { changes, propose, decide } = useRuleChanges(selectedCwd, reload);
	const { failure, clearFailure, onDecide } = useRuleChangeFailure(decide);
	const comments = useRuleComments(selectedCwd, sessions, cardId, sendInput);
	const ruleFilter = useRuleFilter(scopes);
	const payload = useAdvicePayload(selectedCwd, scopes);
	const reviewing = changes.length > 0;

	return (
		<PageShell
			loading={loading}
			header={<RulesHeader cwd={selectedCwd} ruleFilter={ruleFilter} />}
			isEmpty={scopes.length === 0}
			emptyMessage={error ?? "No rule scopes found."}
			maxWidth={reviewing ? "xl" : "lg"}
			sx={{ maxWidth: { lg: reviewing ? 1480 : 1120 } }}
		>
			<RulesNotices
				failure={failure}
				onClearFailure={clearFailure}
				sent={comments.sent}
				onClearSent={comments.clearSent}
			/>
			{payload && <SessionInstructionsCard budget={payloadBudget(payload)} />}
			<RulesGrid
				scopeChars={charsByScope(payload)}
				ruleFilter={ruleFilter}
				actions={{ scopes, changes, onPropose: propose, comments }}
				onDecide={onDecide}
			/>
		</PageShell>
	);
}
