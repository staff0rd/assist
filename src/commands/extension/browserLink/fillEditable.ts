import { showsText } from "./showsText";

const SETTLE_MS = 50;
const SHOW_MS = 500;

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

/** Offers the text to the editor, and tells whether anything took it. */
function offerText(element: HTMLElement, text: string): boolean {
	const handled = !element.dispatchEvent(
		new InputEvent("beforeinput", {
			bubbles: true,
			cancelable: true,
			composed: true,
			inputType: text ? "insertText" : "deleteContentBackward",
			data: text || null,
		}),
	);
	if (handled) return true;
	// why: Slate never sees execCommand, which would leave the page showing text that Slate does not hold
	if (element.closest("[data-slate-editor]")) return false;
	element.ownerDocument.execCommand(
		text ? "insertText" : "delete",
		false,
		text,
	);
	return true;
}

/** Waits for the field to show the text: an editor may draw it late, or put its own text back. */
async function comesToShow(
	element: HTMLElement,
	text: string,
): Promise<boolean> {
	// why: a deadline, not a count, as a background tab stretches each wait to a second
	const deadline = Date.now() + SHOW_MS;
	do {
		await settle();
		if (showsText(element, text)) return true;
	} while (Date.now() < deadline);
	return false;
}

/**
 * Replaces what a contenteditable holds, and throws when the field did not take the text.
 * Rich-text editors keep their own copy of the text, which changes only through input they can
 * handle, never by setting the page's text.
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
	if (!offerText(element, text))
		throw new Error(
			"the field did not take the text: its editor ignored the typing",
		);
	if (!(await comesToShow(element, text)))
		throw new Error(
			"the field did not take the text as typed: it shows something else. Run `assist browser read` to see what it holds now",
		);
}
