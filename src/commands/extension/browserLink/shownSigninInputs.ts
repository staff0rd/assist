import { findSigninFields, isUsable } from "./findSigninFields";
import { signinFormState } from "./signinFormState";
import type { SigninField } from "./types";

type SigninInputs = Partial<Record<SigninField, HTMLElement>>;

/** The sign-in fields the page shows: those the command named, and those detected for the rest. */
export function shownSigninInputs(page: Document = document): SigninInputs {
	const named = [...signinFormState.named].filter(
		([, field]) => field.isConnected && isUsable(field),
	);
	const taken = new Set(named.map(([, field]) => field));
	const detected = Object.entries(findSigninFields(page)).filter(
		([, field]) => !taken.has(field),
	);
	return Object.fromEntries([...detected, ...named]) as SigninInputs;
}
