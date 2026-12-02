import Typography from "@mui/material/Typography";
import type { FilteredScope } from "./filterRuleScopes";
import { ScopeButton } from "./ScopeButton";
import { ScopePayloadChars } from "./ScopePayloadChars";

const groupSx = {
	display: "block",
	px: 1,
	pt: 1,
	pb: 0.25,
	color: "text.disabled",
	textTransform: "uppercase",
	letterSpacing: "0.06em",
} as const;

type Props = {
	entry: FilteredScope;
	group: string | undefined;
	filtering: boolean;
	selected: boolean;
	scopeChars: Map<string, number> | undefined;
	onSelect: (id: string) => void;
};

export function ScopeNavItem({
	entry,
	group,
	filtering,
	selected,
	scopeChars,
	onSelect,
}: Props) {
	return (
		<>
			{group && (
				<Typography variant="caption" sx={groupSx}>
					{group}
				</Typography>
			)}
			<ScopeButton
				entry={entry}
				filtering={filtering}
				payloadChars={
					scopeChars && (
						<ScopePayloadChars
							scope={entry.scope}
							chars={scopeChars.get(entry.scope.id)}
						/>
					)
				}
				selected={selected}
				onSelect={onSelect}
			/>
		</>
	);
}
