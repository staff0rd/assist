import { fillEditable } from "./fillEditable";
import { pressEnterKey } from "./pressEnterKey";

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

export function isField(element: Element): element is Field {
	return ["INPUT", "TEXTAREA", "SELECT"].includes(element.tagName);
}

function setNativeValue(field: Field, text: string): void {
	const setter = Object.getOwnPropertyDescriptor(
		Object.getPrototypeOf(field),
		"value",
	)?.set;
	if (setter) setter.call(field, text);
	else field.value = text;
}

function pressEnter(element: Element): void {
	const proceed = pressEnterKey(element);
	const form = (element as HTMLInputElement).form;
	if (proceed && form && element.tagName === "INPUT") form.requestSubmit();
}

/** Types into the field. Inputs are filled at once; an editor is given time to take the text before Enter. */
export async function typeIntoElement(
	element: HTMLElement,
	text: string,
	submit = false,
): Promise<void> {
	element.focus();
	if (isField(element)) {
		setNativeValue(element, text);
		element.dispatchEvent(new Event("input", { bubbles: true }));
		element.dispatchEvent(new Event("change", { bubbles: true }));
	} else await fillEditable(element, text);
	if (submit) pressEnter(element);
}
