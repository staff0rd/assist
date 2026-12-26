import type { RefMap } from "./createRefMap";
import { findSigninFields } from "./findSigninFields";
import { typeableAt } from "./typeIntoRef";
import type { SigninField, SigninRequest } from "./types";

const FIELDS: SigninField[] = ["username", "password", "code"];

const REF_KEYS = {
	username: "usernameRef",
	password: "passwordRef",
	code: "codeRef",
} as const;

export function signinInputs(
	page: Document,
	refs: RefMap,
	request: SigninRequest,
): Partial<Record<SigninField, HTMLElement>> {
	const inputs: Partial<Record<SigninField, HTMLElement>> =
		findSigninFields(page);
	for (const name of FIELDS) {
		const ref = request[REF_KEYS[name]];
		if (ref !== undefined) inputs[name] = typeableAt(refs, ref);
	}
	return inputs;
}
