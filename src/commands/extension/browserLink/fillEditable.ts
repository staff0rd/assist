const SETTLE_MS = 50;

// why: a timer, as animation frames never come in a background tab
const settle = () =>
	new Promise<void>((resolve) => setTimeout(resolve, SETTLE_MS));

// why: Firefox holds focus events back while its window is inactive, and editors ignore selections until they see one
function announceFocus(element: HTMLElement): void {
	if (element.ownerDocument.hasFocus()) return;
	element.dispatchEvent(new FocusEvent("focus", { composed: true }));
	element.dispatchEvent(
		new FocusEvent("focusin", { bubbles: true, composed: true }),
	);
}

/** Selects everything, in the editor's own way where it has one and then on the page. */
function selectAll(element: HTMLElement): void {
	const mac = navigator.platform.startsWith("Mac");
	// why: CodeMirror ignores the page's selection while the window is inactive, but always handles its shortcut
	element.dispatchEvent(
		new KeyboardEvent("keydown", {
			key: "a",
			code: "KeyA",
			keyCode: 65,
			ctrlKey: !mac,
			metaKey: mac,
			bubbles: true,
			cancelable: true,
			composed: true,
		}),
	);
	element.ownerDocument.getSelection()?.selectAllChildren(element);
}

/**
 * Replaces what a contenteditable holds. Rich-text editors keep their own copy of the text,
 * which changes only through input they can handle, never by setting the page's text.
 */
export async function fillEditable(
	element: HTMLElement,
	text: string,
): Promise<void> {
	announceFocus(element);
	// why: some editors put their own selection back shortly after gaining focus
	await settle();
	selectAll(element);
	// why: editors read the new selection from selectionchange, which comes later
	await settle();
	const untaken = element.dispatchEvent(
		new InputEvent("beforeinput", {
			bubbles: true,
			cancelable: true,
			composed: true,
			inputType: text ? "insertText" : "deleteContentBackward",
			data: text || null,
		}),
	);
	if (untaken)
		element.ownerDocument.execCommand(
			text ? "insertText" : "delete",
			false,
			text,
		);
	await settle();
}
