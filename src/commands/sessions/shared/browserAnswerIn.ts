import { BROWSER_ANSWER_KEY, type BrowserAnswer } from "./browserRequestSchema";
import { toAnswers } from "./toAnswers";

/** The user's answer to a browser request; undefined unless the pane itself sent one. */
export function browserAnswerIn(answers: unknown): BrowserAnswer | undefined {
	const answer = toAnswers(answers)?.[BROWSER_ANSWER_KEY];
	return answer === "allow" || answer === "deny" ? answer : undefined;
}
