/** Presses Enter in the field; false when the page handled it itself. */
export function pressEnterKey(element: Element): boolean {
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
	return proceed;
}
