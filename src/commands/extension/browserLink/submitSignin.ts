import type { browserApi } from "./browserApi";
import { fillAndSend } from "./fillAndSend";
import { requireStillOn } from "./requireStillOn";
import { signinInPage } from "./signinInPage";
import { signinOutcome } from "./signinOutcome";
import { tabTurns } from "./tabTurns";
import type {
	SigninField,
	SigninOutcome,
	SigninPage,
	SigninValues,
} from "./types";
import { withinMs } from "./withinMs";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const CLEAR_TIMEOUT_MS = 5_000;

const ALL_FIELDS: SigninField[] = ["username", "password", "code"];
const SECRETS: SigninField[] = ["password", "code"];

/** Fills and submits the page's sign-in form with no other command on the tab, leaving no password or code behind in it. */
export function submitSignin(
	api: Api,
	tabId: number,
	page: SigninPage,
	values: SigninValues,
): Promise<SigninOutcome> {
	return tabTurns.alone(tabId, async () => {
		await requireStillOn(api, tabId, page);
		let leftover = ALL_FIELDS;
		try {
			const filled = await fillAndSend(api, tabId, page, values);
			const outcome = await signinOutcome(api, tabId, filled);
			// why: the next step of some sign-ins still reads the username from the page
			if (["next", "signed-in"].includes(outcome.outcome)) leftover = SECRETS;
			return outcome;
		} finally {
			await withinMs(
				signinInPage(api, tabId, { step: "clear", fields: leftover }),
				CLEAR_TIMEOUT_MS,
			).catch(() => undefined);
		}
	});
}
