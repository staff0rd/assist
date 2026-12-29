import { isField } from "./typeIntoElement";

/** What a text field or editable element holds now. */
export const fieldText = (field: HTMLElement): string =>
	isField(field) ? field.value : (field.textContent ?? "");
