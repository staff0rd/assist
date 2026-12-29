import { findSigninFields } from "./findSigninFields";
import type { SigninField, SigninPage } from "./types";

const FIELDS: SigninField[] = ["username", "password", "code"];

/** Where this page is and which sign-in fields it shows. */
export function lookAtSignin(): SigninPage {
	const shown = findSigninFields();
	return {
		origin: location.origin,
		host: location.hostname,
		fields: FIELDS.filter((name) => shown[name]),
	};
}
