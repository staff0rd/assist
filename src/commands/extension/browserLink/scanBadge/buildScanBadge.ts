import { slateDesign } from "../../../sessions/web/ui/designSystem/slateDesign";
import { BADGE_PX } from "./drawScanBadgeIcon";

export const SCAN_BADGE_TAG = "assist-scan-badge";

const { color } = slateDesign.dark;
const ringStops = `${color.primary.main},${color.secondary.main},${color.info.main},${color.primary.main}`;

export const LABEL_FADE_MS = 200;

const LABEL_GAP_PX = 24;

const SHADE_TINT = `${color.background}59`;

const HOST_STYLE: Record<string, string> = {
	all: "initial",
	position: "fixed",
	left: "0",
	top: "0",
	right: "0",
	bottom: "0",
	background: SHADE_TINT,
	// why: one below the run approval panel, which must stay undimmed
	"z-index": "2147483646",
	"pointer-events": "none",
	opacity: "0",
	display: "block",
};

const BADGE_CSS = `
.stage { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none; }
.logo { position: relative; flex: none; width: ${BADGE_PX}px; height: ${BADGE_PX}px; }
.logo > * { position: absolute; }
.halo { inset: -35%; border-radius: 50%; background: radial-gradient(circle, rgba(139,156,255,.7) 0, rgba(201,155,255,.3) 40%, transparent 70%); will-change: opacity; }
.ring { inset: -6%; border-radius: 50%; background: conic-gradient(${ringStops}); box-shadow: 0 8px 28px rgba(0,0,0,.35); }
.puck { inset: 0; border-radius: 50%; background: ${color.raised}; box-shadow: inset 0 0 0 1px ${color.line}; }
canvas { inset: 0; width: ${BADGE_PX}px; height: ${BADGE_PX}px; display: block; }
.labels { position: absolute; top: calc(50% + ${BADGE_PX / 2 + LABEL_GAP_PX}px); left: 24px; right: 24px; display: grid; justify-items: center; align-items: start; }
.doing { grid-area: 1 / 1; box-sizing: border-box; max-width: min(440px, 100%); padding: 8px 16px; border: 1px solid ${color.line}; border-radius: 8px; background: ${color.raised}; color: ${color.text.primary}; font: 500 18px/1.4 Geist, "Segoe UI", system-ui, sans-serif; text-align: center; text-wrap: balance; overflow-wrap: anywhere; box-shadow: 0 14px 34px rgba(0,0,0,.45); opacity: 0; transition: opacity ${LABEL_FADE_MS}ms ease; }
.doing small { display: block; color: ${color.text.secondary}; font-size: 14px; font-weight: 400; }
.doing.shown { opacity: 1; }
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
	shadow.innerHTML = `<style>${BADGE_CSS}</style><div class="stage"><div class="logo"><div class="halo"></div><div class="ring"></div><div class="puck"></div><canvas width="${BADGE_PX}" height="${BADGE_PX}"></canvas></div><div class="labels"></div></div>`;
	return {
		host,
		labels: shadow.querySelector(".labels") as HTMLElement,
		halo: shadow.querySelector(".halo") as HTMLElement,
		ring: shadow.querySelector(".ring") as HTMLElement,
		canvas: shadow.querySelector("canvas") as HTMLCanvasElement,
	};
}
