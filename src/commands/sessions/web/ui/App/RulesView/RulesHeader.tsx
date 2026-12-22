import Box from "@mui/material/Box";
import { FoldAllButton } from "./FoldAllButton";
import { RuleFilterInput } from "./RuleFilterInput";
import type { RuleFilter } from "./useRuleFilter";

const headerSx = {
	display: "flex",
	flexWrap: "wrap",
	alignItems: "flex-end",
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

type Props = { ruleFilter: RuleFilter };

export function RulesHeader({ ruleFilter }: Props) {
	const { filter, hint, setFilter, entries, folds } = ruleFilter;
	return (
		<Box component="header" sx={headerSx}>
			<Box sx={controlsSx}>
				<RuleFilterInput value={filter} hint={hint} onChange={setFilter} />
				{entries.length > 0 && <FoldAllButton folds={folds} />}
			</Box>
		</Box>
	);
}
