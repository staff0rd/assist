import { touchTarget } from "../../designSystem/touchTarget";

export const footerRowSx = {
	display: "flex",
	alignItems: "center",
	gap: 1,
	minHeight: touchTarget,
} as const;

export const textSx = {
	flex: 1,
	minWidth: 0,
	display: "flex",
	flexDirection: "column",
	gap: 0.25,
} as const;

export const captionSx = {
	fontSize: 12,
	fontWeight: 600,
	letterSpacing: ".04em",
	textTransform: "uppercase",
} as const;

export const titleSx = {
	fontSize: 16,
	fontWeight: 600,
	whiteSpace: "nowrap",
	overflow: "hidden",
	textOverflow: "ellipsis",
} as const;

export const chevronSx = {
	width: touchTarget,
	height: touchTarget,
	display: "flex",
	alignItems: "center",
	justifyContent: "center",
	color: "text.secondary",
} as const;
