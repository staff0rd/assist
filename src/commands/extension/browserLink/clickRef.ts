import { clickElement } from "./clickElement";
import type { RefMap } from "./createRefMap";
import { actionableAt } from "./actionableAt";
import { showMouseAt } from "./showMouseAt";

export function clickableAt(refs: RefMap, ref: string): Element {
	const element = actionableAt(refs, ref);
	if ((element as HTMLButtonElement).disabled)
		throw new Error(`${ref} is disabled`);
	return element;
}

export async function clickRef(refs: RefMap, ref: string): Promise<void> {
	await showMouseAt(clickableAt(refs, ref), "click");
	// why: the page may have replaced or disabled the element during the glide
	clickElement(clickableAt(refs, ref));
}
