import {
	onePasswordPaths,
	type OfferedLogins,
} from "../../../../../../shared/onePasswordPaths";
import { asSentence } from "./asSentence";
import { postOnePassword } from "./postOnePassword";
import type { PickedLogin } from "./usedOnePassword";

const TIMEOUT_MS = 75_000;

/** The site's logins with the one to start from, or what to tell the user when there are none. */
export async function findOnePasswordLogins(
	host: string,
	item: string | undefined,
): Promise<PickedLogin | { notice: string }> {
	const answer = await postOnePassword<OfferedLogins>(
		onePasswordPaths.logins,
		{ host, item },
		TIMEOUT_MS,
	);
	if ("error" in answer) return { notice: asSentence(answer.error) };
	const { logins, preferred } = answer.data;
	if (logins.length === 0)
		return {
			notice: `No login in 1Password has ${host} as its website. Type the details, or add the website to its login and try again.`,
		};
	return { logins, chosen: preferred ?? logins[0].id };
}
