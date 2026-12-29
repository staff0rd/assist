import type { browserApi } from "./browserApi";
import { fillAndSend } from "./fillAndSend";
import type { SigninHeld } from "./SigninHeld";
import { signinOutcome } from "./signinOutcome";
import type { SigninOutcome, SigninPage, SigninTarget } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const MAX_PAGES = 5;

/** Fills and submits page after page while there is a value for what the site asks for, dropping a code once used. */
export async function sendSigninPages(
	api: Api,
	target: SigninTarget,
	first: SigninPage,
	{ values, usernameBoxes }: SigninHeld,
	onSent: () => void,
): Promise<SigninOutcome> {
	let page = first;
	for (let count = 0; count < MAX_PAGES; count++) {
		const { fields: sent, usernameBox } = await fillAndSend(
			api,
			target,
			page,
			values,
		);
		onSent();
		if (usernameBox && sent.includes("username"))
			usernameBoxes.push(usernameBox);
		if (sent.includes("code")) delete values.code;
		const form = { sent, origin: first.origin, usernameBoxes };
		const outcome = await signinOutcome(api, target, form);
		if (outcome.outcome !== "next") return outcome;
		const { fields } = outcome;
		// why: the user was shown only the first site, so another has to be asked about
		const carriesOn =
			outcome.page.origin === first.origin &&
			fields.every((name) => values[name] !== undefined);
		if (!carriesOn) return outcome;
		page = { ...outcome.page, fields };
	}
	return { outcome: "unclear" };
}
