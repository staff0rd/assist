import { isShown, isUsable } from "./findSigninFields";
import { inputHints } from "./inputHints";
import { isSigninAddress } from "./isSigninAddress";
import { shownSigninInputs } from "./shownSigninInputs";
import { signinFormState } from "./signinFormState";
import type { SigninField, SigninPage } from "./types";

const FIELDS: SigninField[] = ["username", "password", "code"];

/** Whether the page has only disabled a field that was sent, as many do while they wait for the site. */
function holdsSentField(): boolean {
	const { sending, filled } = signinFormState;
	return sending
		.map((name) => filled.get(name))
		.some((field) => field?.isConnected && isShown(field) && !isUsable(field));
}

/** Where this page is and which sign-in fields it shows. */
export function lookAtSignin(): SigninPage {
	const shown = shownSigninInputs();
	return {
		origin: location.origin,
		host: location.hostname,
		fields: FIELDS.filter((name) => shown[name]),
		...(shown.username && {
			usernameBox: `${location.pathname} ${inputHints(shown.username)}`,
		}),
		midway: isSigninAddress(location) || holdsSentField(),
	};
}
