import {
	BROWSER_ANSWER_KEY,
	BROWSER_ANSWERS,
	type BrowserAnswer,
} from "./browserRequestSchema";
import { toAnswers } from "./toAnswers";

/** The user's answer to a browser request; undefined unless the pane itself sent one. */
export function browserAnswerIn(answers: unknown): BrowserAnswer | undefined {
	const answer = toAnswers(answers)?.[BROWSER_ANSWER_KEY];
	return BROWSER_ANSWERS.find((known) => known === answer);
}
