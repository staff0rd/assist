import { filledInputs } from "./filledInputs";
import { fillSignin } from "./fillSignin";
import { findSigninFields } from "./findSigninFields";
import { lookAtSignin } from "./lookAtSignin";
import type { SigninField, SigninPage, SigninValues } from "./types";

function remember(names: SigninField[]): void {
	const shown = findSigninFields();
	for (const name of names) {
		const input = shown[name];
		if (input) filledInputs.set(name, input);
	}
}

/** Fills the fields the page shows, only while it is on `origin`. Errors never include the values. */
export async function fillSigninPage({
	origin,
	username,
	password,
	code,
}: { origin: string } & SigninValues): Promise<SigninPage> {
	const page = lookAtSignin();
	if (page.origin !== origin)
		throw new Error(`the page moved to ${page.host}, so nothing was filled`);
	const values: SigninValues = { username, password, code };
	const filling = page.fields.filter((name) => values[name] !== undefined);
	if (filling.length === 0)
		throw new Error(
			"the page no longer shows the fields asked for, so nothing was filled",
		);
	remember(filling);
	const { filled } = await fillSignin({
		op: "signin",
		host: page.host,
		...values,
	});
	// why: the page may have replaced a field while it was being filled
	remember(filled);
	return { ...page, fields: filled };
}
