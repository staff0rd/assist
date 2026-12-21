import { slateDesign } from "../../../sessions/web/ui/designSystem/slateDesign";
import { BADGE_PX } from "./drawScanBadgeIcon";

export const BADGE_FADE_MS = 600;

export const SCAN_BADGE_TAG = "assist-scan-badge";

const { color } = slateDesign.dark;
const ringStops = `${color.primary.main},${color.secondary.main},${color.info.main},${color.primary.main}`;

const HOST_STYLE: Record<string, string> = {
	all: "initial",
	position: "fixed",
	left: "10px",
	top: "10px",
	width: `${BADGE_PX}px`,
	height: `${BADGE_PX}px`,
	"z-index": "2147483647",
	"pointer-events": "none",
	opacity: "1",
	transition: `opacity ${BADGE_FADE_MS}ms ease`,
	display: "block",
};

const BADGE_CSS = `
div, canvas { position: absolute; pointer-events: none; }
.halo { inset: -12px; border-radius: 50%; background: radial-gradient(circle, rgba(139,156,255,.7) 0, rgba(201,155,255,.3) 40%, transparent 70%); will-change: opacity; }
.ring { inset: -3px; border-radius: 50%; background: conic-gradient(${ringStops}); box-shadow: 0 4px 14px rgba(0,0,0,.35); }
.puck { inset: 0; border-radius: 50%; background: ${color.raised}; box-shadow: inset 0 0 0 1px ${color.line}, 0 4px 12px rgba(14,17,22,.35); }
canvas { inset: 0; width: ${BADGE_PX}px; height: ${BADGE_PX}px; display: block; }
`;

export function ringBackground(deg: number): string {
	return `conic-gradient(from ${deg}deg, ${ringStops})`;
}

export function buildScanBadge() {
	const host = document.createElement(SCAN_BADGE_TAG);
	for (const [name, value] of Object.entries(HOST_STYLE))
		host.style.setProperty(name, value, "important");
	host.setAttribute("aria-hidden", "true");
	const shadow = host.attachShadow({ mode: "closed" });
	shadow.innerHTML = `<style>${BADGE_CSS}</style><div class="halo"></div><div class="ring"></div><div class="puck"></div><canvas width="${BADGE_PX}" height="${BADGE_PX}"></canvas>`;
	return {
		host,
		halo: shadow.querySelector(".halo") as HTMLElement,
		ring: shadow.querySelector(".ring") as HTMLElement,
		canvas: shadow.querySelector("canvas") as HTMLCanvasElement,
	};
}
