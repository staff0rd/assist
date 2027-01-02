import { comparableText, editableText, UNDRAWN } from "./editableText";

/** Whether the editable field shows this text, as far as the editor has drawn it. */
export function showsText(element: HTMLElement, text: string): boolean {
	const wanted = comparableText(text);
	const shown = editableText(element);
	if (!shown.includes(UNDRAWN)) return shown === wanted;
	let from = 0;
	return shown.split(UNDRAWN).every((part) => {
		const drawn = part.trim();
		const at = wanted.indexOf(drawn, from);
		from = at + drawn.length;
		return at !== -1;
	});
}
