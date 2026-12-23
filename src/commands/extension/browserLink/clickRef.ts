import { clickElement } from "./clickElement";
import type { RefMap } from "./createRefMap";
import { isMainFrame } from "./isMainFrame";
import { resolveRef } from "./resolveRef";
import { showMouseClick } from "./scanBadge/showMouseClick";
import { scrollToMiddle } from "./scrollToMiddle";
import { visibleCentre } from "./visibleCentre";

function clickableAt(refs: RefMap, ref: string): Element {
	const element = resolveRef(refs, ref);
	if ((element as HTMLButtonElement).disabled)
		throw new Error(`${ref} is disabled`);
	return element;
}

export async function clickRef(refs: RefMap, ref: string): Promise<void> {
	const element = clickableAt(refs, ref);
	scrollToMiddle(element);
	const point = isMainFrame() ? visibleCentre(element) : undefined;
	if (point) await showMouseClick(point);
	// why: the page may have replaced or disabled the element during the glide
	clickElement(clickableAt(refs, ref));
}
