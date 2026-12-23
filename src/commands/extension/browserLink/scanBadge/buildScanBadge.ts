import { slateDesign } from "../../../sessions/web/ui/designSystem/slateDesign";
import { BADGE_PX } from "./drawScanBadgeIcon";
import { mouseCss, mouseSvg } from "./mouseCss";

export const SCAN_BADGE_TAG = "assist-scan-badge";

const { color } = slateDesign.dark;
const ringStops = `${color.primary.main},${color.secondary.main},${color.info.main},${color.primary.main}`;

export const LABEL_FADE_MS = 200;

const LABEL_GAP_PX = 24;

const ASIDE_MS = 400;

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
.stage { position: absolute; top: 50%; left: 0; right: 0; box-sizing: border-box; padding: 0 24px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${LABEL_GAP_PX}px; transform: translateY(-${BADGE_PX / 2}px); transition: top ${ASIDE_MS}ms ease-in-out, transform ${ASIDE_MS}ms ease-in-out, gap ${ASIDE_MS}ms ease-in-out; }
.stage.aside { flex-direction: row; gap: 16px; }
.stage.bottom { top: 100%; transform: translateY(calc(-100% - 24px)); }
.stage.top { top: 0; transform: translateY(24px); }
.logo { position: relative; flex: none; width: ${BADGE_PX}px; height: ${BADGE_PX}px; transition: width ${ASIDE_MS}ms ease-in-out, height ${ASIDE_MS}ms ease-in-out; }
.aside .logo { width: ${BADGE_PX / 2}px; height: ${BADGE_PX / 2}px; }
.stage.still, .still .logo { transition: none; }
.logo > * { position: absolute; }
.halo { inset: -35%; border-radius: 50%; background: radial-gradient(circle, rgba(139,156,255,.7) 0, rgba(201,155,255,.3) 40%, transparent 70%); will-change: opacity; }
.ring { inset: -6%; border-radius: 50%; background: conic-gradient(${ringStops}); box-shadow: 0 8px 28px rgba(0,0,0,.35); }
.puck { inset: 0; border-radius: 50%; background: ${color.raised}; box-shadow: inset 0 0 0 1px ${color.line}; }
canvas { inset: 0; width: 100%; height: 100%; display: block; }
.labels { min-width: 0; max-width: min(440px, 100%); display: grid; justify-items: center; align-items: start; }
.labels:empty { display: none; }
.aside .labels { align-items: center; }
.doing { grid-area: 1 / 1; box-sizing: border-box; max-width: 100%; padding: 8px 16px; border: 1px solid ${color.line}; border-radius: 8px; background: ${color.raised}; color: ${color.text.primary}; font: 500 18px/1.4 Geist, "Segoe UI", system-ui, sans-serif; text-align: center; text-wrap: balance; overflow-wrap: anywhere; box-shadow: 0 14px 34px rgba(0,0,0,.45); opacity: 0; transition: opacity ${LABEL_FADE_MS}ms ease; }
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
	shadow.innerHTML = `<style>${BADGE_CSS}${mouseCss}</style><div class="stage"><div class="logo"><div class="halo"></div><div class="ring"></div><div class="puck"></div><canvas width="${BADGE_PX}" height="${BADGE_PX}"></canvas></div><div class="labels"></div></div><div class="ripples"></div>${mouseSvg}`;
	return {
		host,
		stage: shadow.querySelector(".stage") as HTMLElement,
		mouse: shadow.querySelector(".mouse") as SVGElement,
		ripples: shadow.querySelector(".ripples") as HTMLElement,
		labels: shadow.querySelector(".labels") as HTMLElement,
		halo: shadow.querySelector(".halo") as HTMLElement,
		ring: shadow.querySelector(".ring") as HTMLElement,
		canvas: shadow.querySelector("canvas") as HTMLCanvasElement,
	};
}
