import { fieldText } from "./fieldText";
import { shownSigninInputs } from "./shownSigninInputs";
import { signinFormState } from "./signinFormState";
import { typeIntoElement } from "./typeIntoElement";
import type { SigninField } from "./types";

/** Empties the fields, including those filled earlier that the page has since hidden. */
export async function clearSigninPage(names: SigninField[]): Promise<void> {
	const shown = shownSigninInputs();
	for (const name of names)
		for (const field of new Set([
			signinFormState.filled.get(name),
			shown[name],
		]))
			if (field?.isConnected && fieldText(field))
				await typeIntoElement(field, "");
}
