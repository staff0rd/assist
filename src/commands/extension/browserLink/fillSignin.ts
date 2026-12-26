import { findSigninFields } from "./findSigninFields";
import { showMouseAt } from "./showMouseAt";
import { typeIntoElement } from "./typeIntoElement";
import type { SigninField, SigninRequest, SigninResult } from "./types";

const FIELDS: SigninField[] = ["username", "password"];

function nothingFilled(shown: SigninField[]): Error {
	if (shown.length === 0)
		return new Error(
			"found no visible username, email or password field on the page; open its sign-in form first",
		);
	return new Error(
		`the 1Password item has no ${shown.join(" or ")} to fill the field shown`,
	);
}

/** Fills the sign-in form's fields from the request. Errors never include the values. */
export async function fillSignin(
	request: SigninRequest,
): Promise<SigninResult> {
	if (location.hostname !== request.host)
		throw new Error(
			`the page is now on ${location.hostname}, not ${request.host}; run the command again`,
		);
	const shown = FIELDS.filter((name) => findSigninFields()[name]);
	const filled: SigninField[] = [];
	for (const name of shown) {
		const value = request[name];
		const field = findSigninFields()[name];
		if (value === undefined || !field) continue;
		await showMouseAt(field, "outline");
		// why: the page may have replaced the field during the glide
		const current = findSigninFields()[name];
		if (!current) continue;
		typeIntoElement(current, value);
		filled.push(name);
	}
	if (filled.length === 0) throw nothingFilled(shown);
	return { filled };
}
