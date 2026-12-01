import ListItemButton from "@mui/material/ListItemButton";
import Typography from "@mui/material/Typography";
import type { FilteredScope } from "./filterRuleScopes";
import { ScopeLabel } from "./ScopeLabel";

export function ScopeButton({
	entry: { scope, total },
	filtering,
	selected,
	onSelect,
}: {
	entry: FilteredScope;
	filtering: boolean;
	selected: boolean;
	onSelect: (id: string) => void;
}) {
	return (
		<ListItemButton
			selected={selected}
			aria-current={selected}
			onClick={() => onSelect(scope.id)}
			sx={{ borderRadius: 1, gap: 1, pl: 1 + scope.depth * 1.75, pr: 1 }}
		>
			<ScopeLabel scope={scope} selected={selected} />
			<Typography
				component="span"
				variant="caption"
				color="text.secondary"
				data-testid="scope-count"
				sx={{ fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}
			>
				{filtering ? `${scope.rules.length} / ${total}` : total}
			</Typography>
		</ListItemButton>
	);
}
