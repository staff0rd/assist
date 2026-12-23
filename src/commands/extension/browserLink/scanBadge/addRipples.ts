import { RIPPLE_GAP_MS, RIPPLE_MS } from "./mouseCss";
import type { Point } from "./pointOnGlide";

export function addRipples(
	ripples: HTMLElement,
	{ x, y }: Point,
	still: boolean,
): void {
	for (const kind of still ? ["still"] : ["early", "late"]) {
		const ring = document.createElement("div");
		ring.className = `ripple ${kind}`;
		ring.style.left = `${x}px`;
		ring.style.top = `${y}px`;
		ripples.append(ring);
		setTimeout(() => ring.remove(), RIPPLE_MS + RIPPLE_GAP_MS);
	}
}
