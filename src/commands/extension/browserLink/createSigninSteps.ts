import type { SigninHeld } from "./SigninHeld";
import { signinAsk } from "./signinAsk";
import type { SigninAsk, SigninField, SigninPage, SigninValues } from "./types";

const nothingHeld = (): SigninHeld => ({ values: {}, usernameBoxes: [] });

/** Where a sign-in stands: the page to fill next, and what the user has given for it so far. */
export function createSigninSteps(first: SigninPage) {
	let page = first;
	let held = nothingHeld();
	return {
		page: () => page,
		held: () => held,
		first: signinAsk(first, first.fields, held),
		give: (values: SigninValues) => void Object.assign(held.values, values),
		forget(names: SigninField[]): void {
			for (const name of names) delete held.values[name];
		},
		forgetAll(): void {
			held = nothingHeld();
		},
		/** Moves on to filling `fields` on this page, and returns what to ask the user for. */
		moveTo(
			now: SigninPage,
			fields: SigninField[],
			problem?: string,
		): SigninAsk {
			// why: what was given for one site must not reach another
			if (now.origin !== page.origin) held = nothingHeld();
			page = { ...now, fields };
			return signinAsk(now, fields, held, problem);
		},
	};
}
