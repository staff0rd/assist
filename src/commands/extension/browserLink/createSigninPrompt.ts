import type { browserApi } from "./browserApi";
import { createSendTurn } from "./createSendTurn";
import { createSigninAttempt } from "./createSigninAttempt";
import { createSigninReply } from "./createSigninReply";
import { createSigninSteps } from "./createSigninSteps";
import type {
	PromptAnswer,
	SigninAsk,
	SigninPage,
	SigninTarget,
	SigninValues,
} from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

/** Takes the user's answers to a sign-in until it ends: its details, a refusal or a close. `askAgain` is told what the site asks for next. */
export function createSigninPrompt(
	api: Api,
	target: SigninTarget,
	first: SigninPage,
	askAgain: (ask: SigninAsk) => void,
) {
	const steps = createSigninSteps(first);
	const reply = createSigninReply(steps.page, steps.forgetAll);
	const turn = createSendTurn(reply.take);

	const attempt = createSigninAttempt(api, target, steps, {
		...reply,
		ask(now, fields, problem): void {
			turn.takeMeanwhile();
			if (!reply.isOver()) askAgain(steps.moveTo(now, fields, problem));
		},
	});

	return {
		settled: reply.settled,
		fail: reply.fail,
		ask: steps.first,
		async answer(given: PromptAnswer): Promise<void> {
			if (given !== "deny" && given !== "close")
				throw new Error("a sign-in needs its details, not an approval");
			turn.answer(given);
		},
		/** Resolves once the site has been sent something. */
		submit: (values: SigninValues): Promise<void> =>
			turn.run((onSent) => attempt(values, onSent)),
	};
}
