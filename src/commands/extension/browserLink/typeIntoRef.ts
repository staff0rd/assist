import type { RefMap } from "./createRefMap";
import { actionableAt } from "./actionableAt";
import { showMouseAt } from "./showMouseAt";
import { isField, typeIntoElement } from "./typeIntoElement";
import type { TypeRequest } from "./types";

export function typeableAt(refs: RefMap, ref: string): HTMLElement {
	const element = actionableAt(refs, ref) as HTMLElement;
	if (!isField(element) && !element.isContentEditable)
		throw new Error(`${ref} is not a text field`);
	if ((element as HTMLInputElement).disabled)
		throw new Error(`${ref} is disabled`);
	return element;
}

export async function typeIntoRef(
	refs: RefMap,
	{ ref, text, submit }: TypeRequest,
): Promise<void> {
	await showMouseAt(typeableAt(refs, ref), "outline");
	// why: the page may have replaced or disabled the field during the glide
	await typeIntoElement(typeableAt(refs, ref), text, submit);
}
