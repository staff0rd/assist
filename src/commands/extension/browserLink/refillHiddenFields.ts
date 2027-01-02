import { fieldText } from "./fieldText";
import { isUsable } from "./findSigninFields";
import { signinFormState } from "./signinFormState";
import { typeIntoElement } from "./typeIntoElement";
import type { SigninValues } from "./types";

/** Puts back what was cleared from fields the page has hidden, as some pages send the username and password again with the code. */
export async function refillHiddenFields(values: SigninValues): Promise<void> {
	for (const [name, field] of signinFormState.filled) {
		const value = values[name];
		if (value === undefined || !field.isConnected) continue;
		if (!isUsable(field) && !fieldText(field))
			await typeIntoElement(field, value);
	}
}
