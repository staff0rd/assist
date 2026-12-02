import { useState } from "react";
import Box from "@mui/material/Box";
import type { RuleActions } from "./RuleActions";
import { RuleChangeReviewPane } from "./RuleChangeReviewPane";
import { RuleFilterEmpty } from "./RuleFilterEmpty";
import { RuleScopeNav } from "./RuleScopeNav";
import { RuleScopePanel } from "./RuleScopePanel";
import { rulesGridSx } from "./rulesGridSx";
import { selectFilteredScope } from "./selectFilteredScope";
import type { RuleFilter } from "./useRuleFilter";
import type { RuleChangeDecision } from "./useRuleChanges";

type Props = {
	ruleFilter: RuleFilter;
	actions: RuleActions;
	scopeChars: Map<string, number> | undefined;
	onDecide: (id: string, decision: RuleChangeDecision) => Promise<unknown>;
};

export function RulesGrid({
	ruleFilter: { entries, filter, pattern },
	actions,
	scopeChars,
	onDecide,
}: Props) {
	const [selectedId, setSelectedId] = useState<string>();
	const { scopes, changes } = actions;
	const reviewing = changes.length > 0;
	const selected = selectFilteredScope(entries, selectedId);
	return (
		<Box sx={rulesGridSx(reviewing)}>
			<RuleScopeNav
				entries={entries}
				filtering={!!pattern}
				selectedId={selected?.id}
				scopeChars={scopeChars}
				onSelect={setSelectedId}
			/>
			{selected ? (
				<RuleScopePanel scope={selected} pattern={pattern} actions={actions} />
			) : (
				pattern && <RuleFilterEmpty filter={filter} />
			)}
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
