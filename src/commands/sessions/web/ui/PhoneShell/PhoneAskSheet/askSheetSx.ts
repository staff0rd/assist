import type { Theme } from "@mui/material/styles";
import { safeAreaInsets } from "../../designSystem/safeAreaInsets";
import { GRAB_HEIGHT } from "../PhoneSheetGrab";

const EXPANDED_HEIGHT = "78%";
const reducedMotion = "@media (prefers-reduced-motion: reduce)";

function ease(t: Theme, ...properties: string[]) {
	const { duration, easing } = t.tokens.motion.split;
	return properties.map((p) => `${p} ${duration}ms ${easing}`).join(", ");
}

function crossfade(t: Theme) {
	const { duration, easing } = t.tokens.motion.crossfade;
	return `opacity ${duration}ms ${easing}`;
}

function footerHeight(t: Theme, pull: number) {
	const { follow, maxGrowth } = t.tokens.motion.tug;
	const growth = Math.round(Math.min(pull, maxGrowth) * follow);
	return `calc(${GRAB_HEIGHT}px + ${t.spacing(1.5)} + ${t.tokens.density.target + growth}px + ${safeAreaInsets.bottom})`;
}

const contents = { display: "contents" } as const;

export function askSheetSx(
	collapsible: boolean,
	collapsed: boolean,
	pull: number,
) {
	if (!collapsible) return contents;
	// why: no transition while tugging, so the footer tracks the finger
	const tugging = pull > 0;
	return (t: Theme) => ({
		flex: "0 1 auto",
		minHeight: 0,
		height: collapsed ? footerHeight(t, pull) : EXPANDED_HEIGHT,
		position: "relative",
		overflow: "hidden",
		display: "flex",
		flexDirection: "column",
		bgcolor: "background.paper",
		transition: tugging ? "none" : ease(t, "height"),
		[reducedMotion]: { transition: "none" },
	});
}

export function askCardLayerSx(collapsible: boolean, collapsed: boolean) {
	if (!collapsible) return contents;
	return (t: Theme) => ({
		position: "absolute",
		inset: 0,
		display: "flex",
		flexDirection: "column",
		opacity: collapsed ? 0 : 1,
		transform: collapsed ? `translateY(${t.spacing(3)})` : "none",
		transition: ease(t, "opacity", "transform"),
		[reducedMotion]: { transform: "none", transition: crossfade(t) },
	});
}

export function askFooterSx(collapsed: boolean) {
	return (t: Theme) => ({
		position: "absolute",
		top: 0,
		left: 0,
		right: 0,
		display: "flex",
		flexDirection: "column",
		alignItems: "stretch",
		pt: 0.75,
		pl: 2,
		pr: 1,
		pb: safeAreaInsets.bottom,
		borderTop: 1,
		borderColor: "divider",
		textAlign: "left",
		color: "text.primary",
		opacity: collapsed ? 1 : 0,
		transition: ease(t, "opacity"),
		[reducedMotion]: { transition: crossfade(t) },
	});
}
