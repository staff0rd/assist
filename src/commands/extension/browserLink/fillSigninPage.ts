import { fieldText } from "./fieldText";
import { lookAtSignin } from "./lookAtSignin";
import { refillHiddenFields } from "./refillHiddenFields";
import { shownSigninInputs } from "./shownSigninInputs";
import { signinFormState } from "./signinFormState";
import type { SigninField, SigninPage, SigninValues } from "./types";
import { typeSigninFields } from "./typeSigninFields";

type SigninInputs = ReturnType<typeof shownSigninInputs>;

function remember(shown: SigninInputs, names: SigninField[]): void {
	for (const name of names) {
		const field = shown[name];
		if (field) signinFormState.filled.set(name, field);
	}
}

/** Whether to fill a username that was not asked for: only beside a password, as it may be a newsletter's. */
function lacksUsername({ username, password }: SigninInputs): boolean {
	return !!password && !!username && !fieldText(username);
}

/** Fills the fields the page shows, only while it is on `origin` and shows all those `asked` for. Errors never include the values. */
export async function fillSigninPage({
	origin,
	fields: asked,
	username,
	password,
	code,
}: {
	origin: string;
	fields: SigninField[];
} & SigninValues): Promise<SigninPage> {
	const shown = shownSigninInputs.bind(undefined, document);
	const page = lookAtSignin();
	if (page.origin !== origin)
		throw new Error(`the page moved to ${page.host}, so nothing was filled`);
	const values: SigninValues = { username, password, code };
	const filling = page.fields.filter(
		(name) =>
			values[name] !== undefined &&
			(name !== "username" || asked.includes(name) || lacksUsername(shown())),
	);
	if (
		filling.length === 0 ||
		!asked.every((name) => page.fields.includes(name))
	)
		throw new Error(
			"the page no longer shows the fields asked for, so nothing was filled",
		);
	await refillHiddenFields(values);
	remember(shown(), filling);
	const filled = await typeSigninFields(filling, values, shown);
	// why: the page may have replaced a field while it was being filled
	remember(shown(), filled);
	signinFormState.sending = filled;
	return { ...page, fields: filled };
}
