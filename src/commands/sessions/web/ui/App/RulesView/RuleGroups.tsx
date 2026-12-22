import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import type { RuleActions } from "./RuleActions";
import { RuleFilterEmpty } from "./RuleFilterEmpty";
import { RuleGroup } from "./RuleGroup";
import type { RuleFilter } from "./useRuleFilter";

type Props = {
	ruleFilter: RuleFilter;
	actions: RuleActions;
};

export function RuleGroups({
	ruleFilter: { entries, filter, pattern, folds },
	actions,
}: Props) {
	if (entries.length === 0 && pattern)
		return <RuleFilterEmpty filter={filter} />;
	return (
		<Paper variant="outlined" sx={{ minWidth: 0, overflow: "hidden" }}>
			{entries.length === 0 && (
				<Typography color="text.secondary" align="center" sx={{ px: 2, py: 4 }}>
					No rules reach this repo yet. Ask an agent to add one.
				</Typography>
			)}
			{entries.map((entry) => (
				<RuleGroup
					key={entry.scope.id}
					entry={entry}
					pattern={pattern}
					folds={folds}
					actions={actions}
				/>
			))}
		</Paper>
	);
}
