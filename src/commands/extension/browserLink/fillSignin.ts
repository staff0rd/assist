import { pageRefs, type RefMap } from "./createRefMap";
import { showMouseAt } from "./showMouseAt";
import { typeIntoElement } from "./typeIntoElement";
import type { SigninField, SigninRequest, SigninResult } from "./types";
import { signinInputs } from "./signinInputs";

const FIELDS: SigninField[] = ["username", "password", "code"];

const LABELS: Record<SigninField, string> = {
	username: "username",
	password: "password",
	code: "one-time password",
};

function nothingFilled(shown: SigninField[]): Error {
	if (shown.length === 0)
		return new Error(
			"found no visible username, email, password or one-time code field on the page; open its sign-in form first, or name the fields with --username-ref/--password-ref/--code-ref",
		);
	return new Error(
		`the 1Password item has no ${shown.map((name) => LABELS[name]).join(" or ")} to fill the field shown`,
	);
}

/** Fills the sign-in form's fields from the request, or without `request.host` only reports the page's host. Errors never include the values. */
export async function fillSignin(
	request: SigninRequest,
	refs: RefMap = pageRefs,
): Promise<SigninResult> {
	const page = document;
	const host = location.hostname;
	if (request.host === undefined) return { host, filled: [] };
	if (host !== request.host)
		throw new Error(
			`the page is now on ${host}, not ${request.host}; run the command again`,
		);
	const shown = FIELDS.filter(
		(name) => signinInputs(page, refs, request)[name],
	);
	const filled: SigninField[] = [];
	for (const name of shown) {
		const value = request[name];
		const field = signinInputs(page, refs, request)[name];
		if (value === undefined || !field) continue;
		await showMouseAt(field, "outline");
		// why: the page may have replaced the field during the glide
		const current = signinInputs(page, refs, request)[name];
		if (!current) continue;
		typeIntoElement(current, value);
		filled.push(name);
	}
	if (filled.length === 0) throw nothingFilled(shown);
	return { host, filled };
}
