import { openRunApprovals } from "./openRunApprovals";
import { BROWSER_RUN_ANSWER_TYPE, type RunAnswerMessage } from "./types";

/** Resolves whether the panel took the answer; undefined for any other message. */
export function answerRunApprovalMessage(
	message: unknown,
): Promise<boolean> | undefined {
	const given = message as Partial<RunAnswerMessage> | undefined;
	if (given?.type !== BROWSER_RUN_ANSWER_TYPE) return undefined;
	const { approval, decision } = given as RunAnswerMessage;
	const settle = openRunApprovals.get(approval);
	settle?.(decision);
	return Promise.resolve(settle !== undefined);
}
