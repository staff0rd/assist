import type { Theme } from "@mui/material/styles";

const WARN_PERCENT = 75;
const OVER_PERCENT = 90;

export function cpuLevelColor(percent: number | null) {
	return ({ tokens }: Theme): string => {
		const { secondary, level } = tokens.color.onAppBar;
		if (percent === null || percent < WARN_PERCENT) return secondary;
		return percent < OVER_PERCENT ? level.warn : level.over;
	};
}
