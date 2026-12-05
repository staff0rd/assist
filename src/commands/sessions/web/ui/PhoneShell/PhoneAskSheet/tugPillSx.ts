import type { Theme } from "@mui/material/styles";
import { GRAB_WIDTH } from "../PhoneSheetGrab";

const reducedMotion = "@media (prefers-reduced-motion: reduce)";

export function tugPillSx(pull: number) {
	return (t: Theme) => {
		const { threshold, pillGrowth, pillReady } = t.tokens.motion.tug;
		const ready = pull >= threshold;
		const grown =
			GRAB_WIDTH + (Math.min(pull, threshold) / threshold) * pillGrowth;
		return {
			width: ready ? pillReady : Math.round(grown),
			...(ready && { bgcolor: "primary.main", opacity: 1 }),
			transition: ["width", "background-color"]
				.map((p) => `${p} ${t.tokens.motion.crossfade.duration}ms`)
				.join(", "),
			[reducedMotion]: { transition: "none" },
		};
	};
}
