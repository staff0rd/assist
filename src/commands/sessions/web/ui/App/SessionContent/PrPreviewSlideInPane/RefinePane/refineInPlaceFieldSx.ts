import type { Theme } from "@mui/material";

export const refineInPlaceFieldSx = {
	mx: -0.75,
	px: 0.75,
	py: 0,
	borderRadius: 1,
	color: "inherit",
	bgcolor: "action.hover",
	transition: "background-color .2s ease, box-shadow .2s ease",
	"&:hover": { bgcolor: "action.selected" },
	"&.Mui-focused": {
		bgcolor: (t: Theme) => t.tokens.color.wash.accent,
		boxShadow: (t: Theme) => `0 0 0 2px ${t.palette.primary.main}`,
	},
	"& .MuiInputBase-input": { p: 0 },
} as const;
