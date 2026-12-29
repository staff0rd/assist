import type { SigninField } from "./types";

/** Tells the user that the site still asks for what it was sent. */
export const signinRefusal = (host: string, sent: SigninField[]): string =>
	sent.includes("code")
		? `${host} did not accept that code. Check it and try again.`
		: `${host} did not accept those details. Check them and try again.`;
