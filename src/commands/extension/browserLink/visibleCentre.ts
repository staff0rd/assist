import { isHiddenElement } from "./isHiddenElement";
import type { Point } from "./scanBadge/pointOnGlide";

const isWithin = (value: number, size: number) => value >= 0 && value <= size;

export function visibleCentre(element: Element): Point | undefined {
	const { left, top, width, height } = element.getBoundingClientRect();
	// why: visually hidden controls are commonly shrunk to 1px rather than removed
	if (width <= 1 || height <= 1 || isHiddenElement(element)) return undefined;
	const centre = { x: left + width / 2, y: top + height / 2 };
	return isWithin(centre.x, globalThis.innerWidth) &&
		isWithin(centre.y, globalThis.innerHeight)
		? centre
		: undefined;
}
