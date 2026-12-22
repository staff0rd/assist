import type { Theme } from "@mui/material/styles";

export const meterSx = {
	track: (t: Theme) => ({
		position: "relative",
		height: t.tokens.density.meter.height,
		borderRadius: 999,
		bgcolor: "action.hover",
	}),
	marker: (left: string) => (t: Theme) => ({
		position: "absolute",
		left,
		top: -t.tokens.density.meter.markerOverhang,
		bottom: -t.tokens.density.meter.markerOverhang,
		width: 2,
		bgcolor: "text.primary",
	}),
};
