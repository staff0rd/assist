import Box from "@mui/material/Box";
import { FoldAllButton } from "./FoldAllButton";
import { RuleFilterInput } from "./RuleFilterInput";
import { RulesTitle } from "./RulesTitle";
import type { RuleFilter } from "./useRuleFilter";

const headerSx = {
	display: "flex",
	flexWrap: "wrap",
	alignItems: "flex-end",
	justifyContent: "space-between",
	gap: 1.5,
	mb: 2,
} as const;

const controlsSx = {
	display: "flex",
	flex: "1 1 auto",
	alignItems: "flex-start",
	justifyContent: "flex-end",
	gap: 1,
} as const;

type Props = { cwd: string; ruleFilter: RuleFilter };

export function RulesHeader({ cwd, ruleFilter }: Props) {
	const { filter, hint, setFilter, entries, folds } = ruleFilter;
	return (
		<Box component="header" sx={headerSx}>
			<RulesTitle cwd={cwd} />
			<Box sx={controlsSx}>
				<RuleFilterInput value={filter} hint={hint} onChange={setFilter} />
				{entries.length > 0 && <FoldAllButton folds={folds} />}
			</Box>
		</Box>
	);
}
