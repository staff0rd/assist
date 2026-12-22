import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { FilteredScope } from "./filterRuleScopes";
import type { RuleActions } from "./RuleActions";
import { ruleFoldId } from "./ruleFoldId";
import { RuleGroupHeader } from "./RuleGroupHeader";
import { RuleRow } from "./RuleRow";
import type { RuleFolds } from "./useRuleFolds";

type Props = {
	entry: FilteredScope;
	pattern: RegExp | undefined;
	folds: RuleFolds;
	actions: RuleActions;
};

export function RuleGroup({ entry, pattern, folds, actions }: Props) {
	const { scope } = entry;
	const open = folds.isOpen(scope.id);
	return (
		<Box
			component="section"
			aria-label={scope.name}
			sx={{ "& + &": { borderTop: 1, borderColor: "divider" } }}
		>
			<RuleGroupHeader
				entry={entry}
				filtering={!!pattern}
				open={open}
				onToggle={() => folds.toggle(scope.id)}
			/>
			{open && scope.error && (
				<Typography color="error" variant="body2" sx={{ px: 2, py: 1.5 }}>
					Couldn't read {scope.name}: {scope.error}
				</Typography>
			)}
			{open && (
				<Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
					{scope.rules.map((rule, index) => {
						const id = ruleFoldId(scope.id, rule);
						return (
							<RuleRow
								key={`${id}:${index}`}
								rule={rule}
								scope={scope}
								pattern={pattern}
								actions={actions}
								open={folds.isOpen(id)}
								onToggle={() => folds.toggle(id)}
							/>
						);
					})}
				</Box>
			)}
		</Box>
	);
}
