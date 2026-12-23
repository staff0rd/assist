import { scrollToMiddle } from "./scrollToMiddle";

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

function isField(element: Element): element is Field {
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

function fillEditable(element: HTMLElement, text: string): void {
	element.textContent = text;
	element.dispatchEvent(
		new InputEvent("input", {
			bubbles: true,
			inputType: "insertText",
			data: text,
		}),
	);
}

function pressEnter(element: Element): void {
	const init: KeyboardEventInit = {
		key: "Enter",
		code: "Enter",
		keyCode: 13,
		bubbles: true,
		cancelable: true,
		composed: true,
	};
	const proceed = element.dispatchEvent(new KeyboardEvent("keydown", init));
	element.dispatchEvent(new KeyboardEvent("keypress", init));
	element.dispatchEvent(new KeyboardEvent("keyup", init));
	const form = (element as HTMLInputElement).form;
	if (proceed && form && element.tagName === "INPUT") form.requestSubmit();
}

export function typeIntoElement(
	element: Element,
	ref: string,
	text: string,
	submit = false,
): void {
	const editable = (element as HTMLElement).isContentEditable;
	if (!isField(element) && !editable)
		throw new Error(`${ref} is not a text field`);
	if ((element as Field).disabled) throw new Error(`${ref} is disabled`);
	scrollToMiddle(element);
	(element as HTMLElement).focus();
	if (isField(element)) {
		setNativeValue(element, text);
		element.dispatchEvent(new Event("input", { bubbles: true }));
		element.dispatchEvent(new Event("change", { bubbles: true }));
	} else fillEditable(element as HTMLElement, text);
	if (submit) pressEnter(element);
}
