import type { Theme } from "@mui/material/styles";
import { inChanges } from "./inChanges";

export function changeBarSx(t: Theme) {
	const { wash } = t.tokens.color;
	const indent = t.spacing(2.5);
	return {
		[inChanges("[data-change]")]: {
			position: "relative",
			isolation: "isolate",
			scrollMarginBlock: t.spacing(6),
		},
		[inChanges("[data-change]::before")]: {
			content: '""',
			position: "absolute",
			zIndex: -1,
			top: 0,
			bottom: 0,
			right: `calc(-1 * ${indent})`,
			left: `min(${t.spacing(-1)}, calc(-1 * var(--change-indent, 1) * ${indent}))`,
			borderLeft: 4,
			borderColor: "text.secondary",
			pointerEvents: "none",
		},
		[inChanges('[data-change="added"]::before')]: {
			bgcolor: wash.success,
			borderColor: "success.main",
		},
		[inChanges('[data-change="removed"]::before')]: {
			bgcolor: wash.error,
			borderColor: "error.main",
		},
		[inChanges("[data-change][data-change-current]::before")]: {
			outline: 2,
			outlineColor: "primary.main",
			outlineOffset: -2,
			borderRadius: "2px",
		},
	};
}
