import Box from "@mui/material/Box";
import type { RuleActions } from "./RuleActions";
import { RuleChangeReviewPane } from "./RuleChangeReviewPane";
import { RuleScopeNav } from "./RuleScopeNav";
import { RuleScopePanel } from "./RuleScopePanel";
import { rulesGridSx } from "./rulesGridSx";
import { selectFilteredScope } from "./selectFilteredScope";
import type { FilteredScope } from "./filterRuleScopes";
import type { RuleChangeDecision } from "./useRuleChanges";

type Props = {
	entries: FilteredScope[];
	filtering: boolean;
	selectedId: string | undefined;
	onSelect: (id: string) => void;
	actions: RuleActions;
	onDecide: (id: string, decision: RuleChangeDecision) => Promise<unknown>;
};

export function RulesGrid({
	entries,
	filtering,
	selectedId,
	onSelect,
	actions,
	onDecide,
}: Props) {
	const { scopes, changes } = actions;
	const reviewing = changes.length > 0;
	const selected = selectFilteredScope(entries, selectedId);
	return (
		<Box sx={rulesGridSx(reviewing)}>
			<RuleScopeNav
				entries={entries}
				filtering={filtering}
				selectedId={selected?.id}
				onSelect={onSelect}
			/>
			{selected && <RuleScopePanel scope={selected} actions={actions} />}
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
