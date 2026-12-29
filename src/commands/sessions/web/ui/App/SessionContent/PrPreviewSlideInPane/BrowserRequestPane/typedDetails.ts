import type { SigninValues } from "../../../../../../../extension/browserLink/types";

/** What was typed, without the spaces that authenticator apps show in a code. */
export function typedDetails({ code, ...values }: SigninValues): SigninValues {
	const all = { ...values, code: code?.replace(/\s/g, "") };
	return Object.fromEntries(Object.entries(all).filter(([, value]) => value));
}
