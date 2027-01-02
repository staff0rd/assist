import { collapseText } from "./collapseText";

/** Stands for text that CodeMirror leaves off the page while it is scrolled out of view. */
export const UNDRAWN = "\0";

// why: editors pad empty lines and selection edges with invisible characters
const INVISIBLE = /[\u200B-\u200D\u2060\uFEFF]/g;

/** Text in the form that editor text is compared in, where a line break counts only as a gap between words. */
export const comparableText = (text: string): string =>
	collapseText(text.replace(INVISIBLE, ""), Number.POSITIVE_INFINITY);

function rawText(node: Node): string {
	if (node.nodeType === 3) return node.nodeValue ?? "";
	if (node.nodeType !== 1) return "";
	const element = node as HTMLElement;
	if (element.tagName === "BR") return "\n";
	if (element.classList.contains("cm-gap")) return UNDRAWN;
	// why: placeholders and controls that the editor draws inside the field are not its text
	if (element.getAttribute("contenteditable") === "false") return "";
	const display =
		element.ownerDocument.defaultView?.getComputedStyle(element).display ?? "";
	if (display === "none") return "";
	const text = [...element.childNodes].map(rawText).join("");
	return /^(inline|contents)/.test(display) ? text : `\n${text}\n`;
}

/** The text an editable field shows, without the placeholder an editor may draw in it. */
export const editableText = (element: HTMLElement): string =>
	comparableText([...element.childNodes].map(rawText).join(""));
