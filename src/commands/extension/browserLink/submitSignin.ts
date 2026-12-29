import type { browserApi } from "./browserApi";
import { requireStillOn } from "./requireStillOn";
import { sendSigninPages } from "./sendSigninPages";
import { signinInPage } from "./signinInPage";
import { tabTurns } from "./tabTurns";
import type {
	SigninField,
	SigninOutcome,
	SigninPage,
	SigninTarget,
} from "./types";
import type { SigninHeld } from "./SigninHeld";
import { withinMs } from "./withinMs";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const CLEAR_TIMEOUT_MS = 5_000;

const ALL_FIELDS: SigninField[] = ["username", "password", "code"];
const SECRETS: SigninField[] = ["password", "code"];

/** Signs in with no other command on the tab, leaving no password or code behind in the page. `onSent` is called once the site has been sent something. */
export function submitSignin(
	api: Api,
	target: SigninTarget,
	page: SigninPage,
	held: SigninHeld,
	onSent: () => void = () => undefined,
): Promise<SigninOutcome> {
	return tabTurns.alone(target.tabId, async () => {
		await requireStillOn(api, target, page);
		let leftover = ALL_FIELDS;
		try {
			const outcome = await sendSigninPages(api, target, page, held, onSent);
			// why: the next step of some sign-ins still reads the username from the page
			if (["next", "signed-in"].includes(outcome.outcome)) leftover = SECRETS;
			// why: the page that was filled is gone, and assist may not touch the one there now
			if (outcome.outcome === "moved") leftover = [];
			return outcome;
		} finally {
			if (leftover.length > 0)
				await withinMs(
					signinInPage(api, target, { step: "clear", fields: leftover }),
					CLEAR_TIMEOUT_MS,
				).catch(() => undefined);
		}
	});
}
