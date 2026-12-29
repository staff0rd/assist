import { asSentence } from "./asSentence";
import { sendFromOnePassword } from "./sendFromOnePassword";
import { useOnePasswordLookup } from "./useOnePasswordLookup";
import { useOnePasswordOffer } from "./useOnePasswordOffer";
import type { SigninAsk } from "./useSigninForm";
import { usedOnePassword } from "./usedOnePassword";

/** Fills a sign-in from 1Password on the computer the user is at. Only the logins' titles and vaults come here. */
export function useOnePassword(ask: SigninAsk, node: string | undefined) {
	const { request, host, fields, later } = ask;
	const before = usedOnePassword.get(request);
	const used = before?.host === host ? before : undefined;
	const offer = useOnePasswordOffer();
	const { picked, ...lookup } = useOnePasswordLookup(ask, used);

	async function send(): Promise<string | undefined> {
		if (!picked) return "no 1Password login is chosen";
		const signin = { request, host, login: picked.chosen, fields, later, node };
		const failure = await sendFromOnePassword(signin, picked.logins);
		if (failure !== undefined) lookup.typeInstead();
		return failure;
	}

	return {
		...lookup,
		usable: offer?.usable === true,
		problem: offer?.problem && asSentence(offer.problem),
		logins: picked?.logins,
		chosen: picked?.chosen,
		send,
		/** Whether this step is only the code of the login just used; true once. */
		takeCarryOn(): boolean {
			if (!used?.carriesOn || fields.some((name) => name !== "code"))
				return false;
			used.carriesOn = false;
			return true;
		},
	};
}
