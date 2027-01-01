import type { Theme } from "@mui/material/styles";

const WARN_PERCENT = 75;
const OVER_PERCENT = 90;

/** `surface` picks colours that read on the app bar or on a menu. */
export function cpuLevelColor(
	percent: number | null,
	surface: "onAppBar" | "onMenu" = "onAppBar",
) {
	return ({ tokens }: Theme): string => {
		const { reading, level } = tokens.color[surface];
		if (percent === null || percent < WARN_PERCENT) return reading;
		return percent < OVER_PERCENT ? level.warn : level.over;
	};
}
