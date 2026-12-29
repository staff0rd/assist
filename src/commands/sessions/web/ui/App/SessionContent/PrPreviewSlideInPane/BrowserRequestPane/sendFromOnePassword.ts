import {
	onePasswordPaths,
	type OnePasswordSignin,
} from "../../../../../../shared/onePasswordPaths";
import { postOnePassword } from "./postOnePassword";
import { type PickedLogin, usedOnePassword } from "./usedOnePassword";

// why: reading the login can wait a minute for an unlock, before the same wait for Firefox as typed details
const TIMEOUT_MS = 140_000;

/** Signs in with the chosen login, and returns why it was not sent, if it was not. */
export async function sendFromOnePassword(
	signin: OnePasswordSignin,
	logins: PickedLogin["logins"],
): Promise<string | undefined> {
	const { request, host, login: chosen } = signin;
	// why: the site's next step can be shown before this is answered
	usedOnePassword.set(request, { logins, host, chosen, carriesOn: true });
	const answer = await postOnePassword(
		onePasswordPaths.signin,
		signin,
		TIMEOUT_MS,
	);
	if (!("error" in answer)) return undefined;
	usedOnePassword.delete(request);
	return answer.error;
}
