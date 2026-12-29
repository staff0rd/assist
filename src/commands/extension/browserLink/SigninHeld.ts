import type { SigninValues } from "./types";

/** What an open sign-in request keeps, in memory only, until it ends. Never log, echo or store the values. */
export type SigninHeld = {
	values: SigninValues;
	/** The username fields filled so far. */
	usernameBoxes: string[];
};
