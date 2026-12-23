import { isHiddenElement } from "./isHiddenElement";
import type { MouseTarget } from "./scanBadge/MouseTarget";
import type { Point } from "./scanBadge/pointOnGlide";

const isWithin = (value: number, size: number) => value >= 0 && value <= size;

export function isInViewport({ x, y }: Point): boolean {
	return (
		isWithin(x, globalThis.innerWidth) && isWithin(y, globalThis.innerHeight)
	);
}

export function visibleTarget(element: Element): MouseTarget | undefined {
	const { left, top, width, height } = element.getBoundingClientRect();
	// why: visually hidden controls are commonly shrunk to 1px rather than removed
	if (width <= 1 || height <= 1 || isHiddenElement(element)) return undefined;
	const target = { x: left + width / 2, y: top + height / 2, width, height };
	return isInViewport(target) ? target : undefined;
}
