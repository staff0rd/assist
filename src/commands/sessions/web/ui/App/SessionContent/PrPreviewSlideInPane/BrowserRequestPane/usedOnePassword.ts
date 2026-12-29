import type { OfferedLogins } from "../../../../../../shared/onePasswordPaths";

export type PickedLogin = {
	logins: OfferedLogins["logins"];
	chosen: string;
};

type Used = PickedLogin & {
	host: string;
	/** A code that the site asks for next is sent without asking the user again. */
	carriesOn: boolean;
};

/** The 1Password login each sign-in was filled from, by request, as every step of a sign-in is a form of its own. */
export const usedOnePassword = new Map<string, Used>();
