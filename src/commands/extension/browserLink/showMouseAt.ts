import { isMainFrame } from "./isMainFrame";
import type { MouseGesture } from "./scanBadge/createMouse";
import { showMouse } from "./scanBadge/showMouse";
import { scrollToMiddle } from "./scrollToMiddle";
import { visibleTarget } from "./visibleTarget";

export async function showMouseAt(
	element: Element,
	gesture: MouseGesture,
): Promise<void> {
	scrollToMiddle(element);
	const target = isMainFrame() ? visibleTarget(element) : undefined;
	if (target) await showMouse(target, gesture);
}
