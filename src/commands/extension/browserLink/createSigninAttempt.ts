import { type AskAgain, askForPageNow } from "./askForPageNow";
import type { browserApi } from "./browserApi";
import type { createSigninSteps } from "./createSigninSteps";
import { signinRefusal } from "./signinRefusal";
import { submitSignin } from "./submitSignin";
import type {
	SigninField,
	SigninOutcome,
	SigninPage,
	SigninTarget,
	SigninValues,
} from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

type Steps = ReturnType<typeof createSigninSteps>;

type Next = {
	ask: AskAgain;
	end: (outcome: Exclude<SigninOutcome, { page: SigninPage }>) => void;
	fail: (error: string) => void;
};

/** Tries the user's details on the site, and then asks for more, ends or fails. Throws only when nothing was sent and the form still fits the page. */
export function createSigninAttempt(
	api: Api,
	target: SigninTarget,
	steps: Steps,
	{ ask, end, fail }: Next,
) {
	function follow(outcome: SigninOutcome): void {
		if (outcome.outcome === "next") return ask(outcome.page, outcome.fields);
		if (outcome.outcome !== "refused") return end(outcome);
		const { page, fields, sent } = outcome;
		steps.forget([...fields, ...sent]);
		ask(page, fields, signinRefusal(page.host, sent));
	}

	return async (values: SigninValues, onSent: () => void): Promise<void> => {
		let wasSent = false;
		const noteSent = () => {
			wasSent = true;
			onSent();
		};
		steps.give(values);
		try {
			follow(
				await submitSignin(api, target, steps.page(), steps.held(), noteSent),
			);
		} catch (error) {
			steps.forget(Object.keys(values) as SigninField[]);
			const failure = { error: error as Error, wasSent };
			if (await askForPageNow(api, target, steps, ask, failure)) return;
			if (!wasSent) throw error;
			fail(failure.error.message);
		}
	};
}
