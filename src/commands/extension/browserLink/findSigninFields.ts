import { bestUsername } from "./bestUsername";
import { isHiddenElement } from "./isHiddenElement";
import type { SigninField } from "./types";

type SigninInputs = Partial<Record<SigninField, HTMLInputElement>>;

function inputsIn(root: ParentNode): HTMLInputElement[] {
	return [...root.querySelectorAll("*")].flatMap((element) => {
		if (element.localName === "input") return [element as HTMLInputElement];
		return element.shadowRoot ? inputsIn(element.shadowRoot) : [];
	});
}

function isShown(input: HTMLInputElement): boolean {
	if (input.checkVisibility && !input.checkVisibility()) return false;
	for (let node: Element | null = input; node; node = node.parentElement)
		if (isHiddenElement(node)) return false;
	return true;
}

function isUsable(input: HTMLInputElement): boolean {
	return !input.disabled && !input.readOnly && isShown(input);
}

/** The visible, editable username/email and password inputs of the page's sign-in form. */
export function findSigninFields(root: ParentNode = document): SigninInputs {
	const inputs = inputsIn(root).filter(isUsable);
	const password = inputs.find((input) => input.type === "password");
	const username = bestUsername(inputs, password);
	return { ...(username && { username }), ...(password && { password }) };
}
