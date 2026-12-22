import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { raisedBgcolor } from "../../designSystem/raisedBgcolor";
import { ExpandButton } from "../../ExpandButton";
import type { FilteredScope } from "./filterRuleScopes";
import { RuleGroupTitle } from "./RuleGroupTitle";

const headerSx = {
	display: "flex",
	alignItems: "center",
	gap: 1,
	px: 1.5,
	py: 1,
	bgcolor: raisedBgcolor,
} as const;

type Props = {
	entry: FilteredScope;
	filtering: boolean;
	open: boolean;
	onToggle: () => void;
};

export function RuleGroupHeader({ entry, filtering, open, onToggle }: Props) {
	const { scope, total } = entry;
	return (
		<Box sx={headerSx}>
			<ExpandButton
				open={open}
				label={`${open ? "Collapse" : "Expand"} ${scope.name}`}
				onToggle={onToggle}
			/>
			<RuleGroupTitle scope={scope} />
			{!scope.error && (
				<Typography
					variant="caption"
					color="text.secondary"
					data-testid="group-count"
					sx={{ fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}
				>
					{filtering ? `${scope.rules.length} / ${total}` : total}
				</Typography>
			)}
		</Box>
	);
}
