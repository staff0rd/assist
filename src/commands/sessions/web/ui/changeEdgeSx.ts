import type { Theme } from "@mui/material/styles";

export type ChangeTone = "added" | "removed" | "changed";

/** The bar and wash that mark a changed block, drawn behind it. */
export function changeEdgeSx(t: Theme) {
	const { wash } = t.tokens.color;
	return {
		row: {
			position: "relative",
			isolation: "isolate",
			scrollMarginBlock: t.spacing(6),
		},
		bar: {
			content: '""',
			position: "absolute",
			zIndex: -1,
			top: 0,
			bottom: 0,
			borderLeft: 4,
			borderColor: "text.secondary",
			pointerEvents: "none",
		},
		changed: {},
		added: { bgcolor: wash.success, borderColor: "success.main" },
		removed: { bgcolor: wash.error, borderColor: "error.main" },
		current: {
			outline: 2,
			outlineColor: "primary.main",
			outlineOffset: -2,
			borderRadius: "2px",
		},
	} as const;
}
