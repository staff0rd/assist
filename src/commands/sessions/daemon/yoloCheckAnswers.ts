import { CHECK_RESULT_KEY } from "../shared/askCheckInputSchema";
import type { Session } from "./createSession";

export function yoloCheckAnswers(
	_body: string,
	session: Session,
): Record<string, string> | undefined {
	return session.reviewStarted ? { [CHECK_RESULT_KEY]: "works" } : undefined;
}
