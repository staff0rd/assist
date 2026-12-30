import { buildReviewYoloOffMessage } from "../../backlog/buildReviewYoloOffMessage";
import type { Session } from "./createSession";
import { runsYolo } from "./runsYolo";

/**
 * The prompt that resumes a Review whose yolo the user's restart switches off, or undefined when there is nothing to tell it.
 * It is the resume prompt rather than a queued message so the agent reads it before it can act on the old yolo completion rule.
 */
export function restartedReviewPrompt(session: Session): string | undefined {
	if (!session.reviewStarted || !runsYolo(session)) return undefined;
	const message = buildReviewYoloOffMessage();
	if (session.status === "waiting") return message;
	return `${message}\n\nA restart interrupted this conversation. Continue from where you left off.`;
}
