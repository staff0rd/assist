import List from "@mui/material/List";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { Fragment } from "react";
import type { FilteredScope } from "./filterRuleScopes";
import { NoMatchingScope } from "./NoMatchingScope";
import { scopeGroup } from "./scopeGroup";
import { ScopeButton } from "./ScopeButton";

type Props = {
	entries: FilteredScope[];
	filtering: boolean;
	selectedId: string | undefined;
	onSelect: (id: string) => void;
};

const groupSx = {
	display: "block",
	px: 1,
	pt: 1,
	pb: 0.25,
	color: "text.disabled",
	textTransform: "uppercase",
	letterSpacing: "0.06em",
} as const;

export function RuleScopeNav({
	entries,
	filtering,
	selectedId,
	onSelect,
}: Props) {
	return (
		<Paper
			variant="outlined"
			component="nav"
			aria-label="Rule scopes"
			sx={{ p: 1 }}
		>
			{entries.length === 0 && <NoMatchingScope />}
			<List dense disablePadding>
				{entries.map((entry, index) => {
					const group = scopeGroup(entry.scope);
					const startsGroup =
						index === 0 || scopeGroup(entries[index - 1].scope) !== group;
					return (
						<Fragment key={entry.scope.id}>
							{startsGroup && (
								<Typography variant="caption" sx={groupSx}>
									{group}
								</Typography>
							)}
							<ScopeButton
								entry={entry}
								filtering={filtering}
								selected={entry.scope.id === selectedId}
								onSelect={onSelect}
							/>
						</Fragment>
					);
				})}
			</List>
		</Paper>
	);
}
