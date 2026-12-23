import { screenOrigin } from "./screenOrigin";
import { showMouse } from "./scanBadge/showMouse";
import type { Point } from "./scanBadge/pointOnGlide";
import type { Aim } from "./types";
import { isInViewport } from "./visibleTarget";

const isZero = ({ x, y }: Point) => x === 0 && y === 0;

export async function showMouseInFrame({
	origin,
	target,
	gesture,
}: Aim): Promise<void> {
	const main = screenOrigin(document.defaultView);
	// why: Firefox reports zeros for every page while it resists fingerprinting, which says nothing about where the embedded page is
	if (!main || (isZero(main) && isZero(origin))) return;
	const placed = {
		...target,
		x: target.x + origin.x - main.x,
		y: target.y + origin.y - main.y,
	};
	if (isInViewport(placed)) await showMouse(placed, gesture);
}
