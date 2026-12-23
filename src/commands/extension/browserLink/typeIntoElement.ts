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
	element: HTMLElement,
	text: string,
	submit = false,
): void {
	element.focus();
	if (isField(element)) {
		setNativeValue(element, text);
		element.dispatchEvent(new Event("input", { bubbles: true }));
		element.dispatchEvent(new Event("change", { bubbles: true }));
	} else fillEditable(element, text);
	if (submit) pressEnter(element);
}
