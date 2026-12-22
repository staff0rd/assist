import type { Theme } from "@mui/material/styles";

/** Hover, focus and pressed states for a warning pill or badge that is a button. */
export function promptButtonSx(focusOffset: number) {
	return (t: Theme) => ({
		position: "relative",
		transition: "background-color 120ms, color 120ms",
		"&::before": { content: '""', position: "absolute", inset: "-6px -2px" },
		"&:hover": {
			bgcolor: t.palette.warning.main,
			color: t.palette.warning.contrastText,
		},
		"&:active": { transform: "translateY(1px)" },
		"&.Mui-focusVisible": {
			outline: `${t.tokens.selection.ringWidth}px solid ${t.palette.primary.main}`,
			outlineOffset: focusOffset,
		},
	});
}
