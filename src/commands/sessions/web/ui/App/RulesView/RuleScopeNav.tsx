import List from "@mui/material/List";
import Paper from "@mui/material/Paper";
import type { FilteredScope } from "./filterRuleScopes";
import { NoMatchingScope } from "./NoMatchingScope";
import { scopeGroup } from "./scopeGroup";
import { ScopeNavItem } from "./ScopeNavItem";

type Props = {
	entries: FilteredScope[];
	filtering: boolean;
	selectedId: string | undefined;
	scopeChars?: Map<string, number>;
	onSelect: (id: string) => void;
};

export function RuleScopeNav({
	entries,
	filtering,
	selectedId,
	scopeChars,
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
						<ScopeNavItem
							key={entry.scope.id}
							entry={entry}
							group={startsGroup ? group : undefined}
							filtering={filtering}
							selected={entry.scope.id === selectedId}
							scopeChars={scopeChars}
							onSelect={onSelect}
						/>
					);
				})}
			</List>
		</Paper>
	);
}
