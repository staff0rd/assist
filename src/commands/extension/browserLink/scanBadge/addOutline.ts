import type { MouseTarget } from "./createMouse";
import { OUTLINE_MS } from "./mouseCss";

const OUTSET_PX = 5;

export function addOutline(
	marks: HTMLElement,
	{ x, y, width, height }: MouseTarget,
	still: boolean,
): void {
	marks.querySelector(".outline")?.remove();
	const outline = document.createElement("div");
	outline.className = still ? "outline still" : "outline";
	outline.style.left = `${x - width / 2 - OUTSET_PX}px`;
	outline.style.top = `${y - height / 2 - OUTSET_PX}px`;
	outline.style.width = `${width + 2 * OUTSET_PX}px`;
	outline.style.height = `${height + 2 * OUTSET_PX}px`;
	marks.append(outline);
	setTimeout(() => outline.remove(), OUTLINE_MS);
}
