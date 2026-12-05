import { hiddenBelow } from "./hiddenBelow";

export const READER_INPUT_MS = 700;
const CHANGE_COOLDOWN_MS = 350;
const COLLAPSE_FROM_BOTTOM_PX = 48;

export function distanceFromBottom(el: Element): number {
	const native = Math.max(0, el.scrollHeight - el.scrollTop - el.clientHeight);
	return native + (hiddenBelow(el) ?? 0);
}

export function readerScrollCollapses(scroll: {
	fromBottom: number;
	lastFromBottom: number;
	byReader: boolean;
	sinceChange: number;
}): boolean {
	return (
		scroll.byReader &&
		scroll.sinceChange >= CHANGE_COOLDOWN_MS &&
		scroll.fromBottom > scroll.lastFromBottom &&
		scroll.fromBottom > COLLAPSE_FROM_BOTTOM_PX
	);
}
