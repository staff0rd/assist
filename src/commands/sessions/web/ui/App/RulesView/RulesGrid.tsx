import Box from "@mui/material/Box";
import type { RuleActions } from "./RuleActions";
import { RuleChangeReviewPane } from "./RuleChangeReviewPane";
import { RuleGroups } from "./RuleGroups";
import { rulesGridSx } from "./rulesGridSx";
import type { RuleFilter } from "./useRuleFilter";
import type { RuleChangeDecision } from "./useRuleChanges";

type Props = {
	ruleFilter: RuleFilter;
	actions: RuleActions;
	onDecide: (id: string, decision: RuleChangeDecision) => Promise<unknown>;
};

export function RulesGrid({ ruleFilter, actions, onDecide }: Props) {
	const { scopes, changes } = actions;
	const reviewing = changes.length > 0;
	return (
		<Box sx={rulesGridSx(reviewing)}>
			<RuleGroups ruleFilter={ruleFilter} actions={actions} />
			{reviewing && (
				<RuleChangeReviewPane
					changes={changes}
					scopes={scopes}
					onDecide={onDecide}
				/>
			)}
		</Box>
	);
}
