import { bestCode } from "./bestCode";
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

/** Whether the user can see the field. */
export function isShown(input: HTMLElement): boolean {
	if (input.checkVisibility && !input.checkVisibility()) return false;
	for (let node: Element | null = input; node; node = node.parentElement)
		if (isHiddenElement(node)) return false;
	return true;
}

/** Whether the user could type in the field. */
export function isUsable(field: HTMLElement): boolean {
	const { disabled, readOnly } = field as HTMLInputElement;
	return !disabled && !readOnly && isShown(field);
}

/** The visible, editable username/email, password and one-time code inputs of the page's sign-in form. */
export function findSigninFields(root: ParentNode = document): SigninInputs {
	const inputs = inputsIn(root).filter(isUsable);
	const code = bestCode(inputs);
	const others = inputs.filter((input) => input !== code);
	const password = others.find((input) => input.type === "password");
	const username = bestUsername(others, password);
	return {
		...(username && { username }),
		...(password && { password }),
		...(code && { code }),
	};
}
