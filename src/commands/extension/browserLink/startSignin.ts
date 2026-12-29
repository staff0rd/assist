import { pageRefs } from "./createRefMap";
import { signinFormState } from "./signinFormState";
import type { SigninField, SigninRefs } from "./types";
import { typeableAt } from "./typeIntoRef";

/** Forgets the page's earlier sign-in, and finds the fields named by ref. */
export function startSignin({
	usernameRef,
	passwordRef,
	codeRef,
}: SigninRefs): void {
	const refs: [SigninField, string | undefined][] = [
		["username", usernameRef],
		["password", passwordRef],
		["code", codeRef],
	];
	const named = refs.flatMap(([name, ref]): [SigninField, HTMLElement][] =>
		ref === undefined ? [] : [[name, typeableAt(pageRefs, ref)]],
	);
	signinFormState.named = new Map(named);
	signinFormState.filled.clear();
	signinFormState.sending = [];
}
