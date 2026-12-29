import type { SigninHeld } from "./SigninHeld";
import type { SigninAsk, SigninField, SigninPage } from "./types";

/** What to ask the user for, to fill `fields` on the page: those not held already, and a password that is likely to be next. */
export function signinAsk(
	{ host, fields: shown }: SigninPage,
	fields: SigninField[],
	{ values }: SigninHeld,
	problem?: string,
): SigninAsk {
	const passwordLater =
		shown.every((name) => name === "username") && !values.password;
	return {
		host,
		fields: fields.filter((name) => values[name] === undefined),
		...(passwordLater && { later: ["password"] }),
		...(problem && { problem }),
	};
}
