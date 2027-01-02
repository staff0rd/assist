import { useState } from "react";
import { findOnePasswordLogins } from "./findOnePasswordLogins";
import type { SigninAsk } from "./useSigninForm";
import type { PickedLogin } from "./usedOnePassword";

/** The site's logins and the one chosen, looked up when first opened. `used` is what the sign-in's last step was filled from. */
export function useOnePasswordLookup(
	{ host, item }: SigninAsk,
	used: PickedLogin | undefined,
) {
	const [found, setFound] = useState(used);
	const [picking, setPicking] = useState(used !== undefined);
	const [lookingUp, setLookingUp] = useState(false);
	const [notice, setNotice] = useState<string>();

	async function open(): Promise<void> {
		setNotice(undefined);
		// why: searching again lets the user unlock an account that was left out
		if (found && !found.warnings?.length) return setPicking(true);
		setLookingUp(true);
		const answer = await findOnePasswordLogins(host, item);
		setLookingUp(false);
		if ("notice" in answer) return setNotice(answer.notice);
		setFound(answer);
		setPicking(true);
	}

	return {
		picked: picking ? found : undefined,
		lookingUp,
		notice,
		open: () => void open(),
		choose: (chosen: string) => setFound((now) => now && { ...now, chosen }),
		typeInstead: () => setPicking(false),
	};
}
