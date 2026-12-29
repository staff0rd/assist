import { filledInputs } from "./filledInputs";
import { findSigninFields } from "./findSigninFields";
import { typeIntoElement } from "./typeIntoElement";
import type { SigninField } from "./types";

/** Empties the fields, including those filled earlier that the page has since hidden. */
export function clearSigninPage(names: SigninField[]): void {
	const shown = findSigninFields();
	for (const name of names)
		for (const input of new Set([filledInputs.get(name), shown[name]]))
			if (input?.isConnected && input.value) typeIntoElement(input, "");
	filledInputs.clear();
}
