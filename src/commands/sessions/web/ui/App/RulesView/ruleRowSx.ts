import { raisedBgcolor } from "../../designSystem/raisedBgcolor";

export function ruleRowSx(actionsClass: string, editing: boolean) {
	return {
		display: "grid",
		gridTemplateColumns: "auto minmax(0, 1fr) auto",
		alignItems: "start",
		gap: 1,
		pl: 3.5,
		pr: 1.5,
		py: 1,
		borderTop: 1,
		borderColor: "divider",
		"&:hover": { bgcolor: raisedBgcolor },
		"@media (hover: hover)": {
			[`& .${actionsClass}`]: { opacity: editing ? 1 : 0 },
			[`&:hover .${actionsClass}, &:focus-within .${actionsClass}`]: {
				opacity: 1,
			},
		},
	} as const;
}
