import type { Theme } from "@mui/material/styles";
import { touchTarget } from "../../../../../../../designSystem/touchTarget";
import { sessionTextSize } from "../../../../../../sessionTextSize";
import { sessionTypeSize } from "../../../../../../sessionTypeSize";

const monoSize = (t: Theme) => sessionTextSize(t.tokens.type.secondaryFontSize);
const focusRing = {
	outline: 2,
	outlineColor: "primary.main",
	outlineOffset: 2,
} as const;

export const browserResultSx = {
	// why: the clear border lines the row up with the bordered messages around it
	standalone: {
		mb: 1.5,
		pl: 1.5,
		pr: 1,
		borderLeft: 2,
		borderColor: "transparent",
	},
	line: {
		display: "flex",
		alignItems: "center",
		justifyContent: "flex-start",
		gap: 1,
		width: "100%",
		minHeight: touchTarget,
		pr: 0.5,
		borderRadius: (t: Theme) => `${t.tokens.radius.sm}px`,
		typography: "body2",
		fontSize: sessionTypeSize("body2"),
		color: "text.secondary",
		textAlign: "left",
		"&:hover": { color: "text.primary" },
		"&:active": { bgcolor: "action.hover" },
		"&.Mui-focusVisible": focusRing,
	},
	command: {
		minWidth: 0,
		overflow: "hidden",
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
		fontFamily: "fontFamilyMono",
		fontSize: monoSize,
	},
	worked: { ml: "auto", flex: "none", fontWeight: 500, color: "success.main" },
	failed: { ml: "auto", flex: "none", fontWeight: 500, color: "error.main" },
	output: {
		m: 0,
		mb: 0.5,
		p: 1,
		maxHeight: (t: Theme) => t.tokens.density.resultMaxHeight,
		overflow: "auto",
		bgcolor: (t: Theme) => t.tokens.color.well,
		border: 1,
		borderColor: "divider",
		borderRadius: (t: Theme) => `${t.tokens.radius.sm}px`,
		fontFamily: "fontFamilyMono",
		fontSize: monoSize,
		lineHeight: 1.55,
		color: "text.secondary",
		whiteSpace: "pre-wrap",
		overflowWrap: "anywhere",
		"&:focus-visible": focusRing,
	},
} as const;
