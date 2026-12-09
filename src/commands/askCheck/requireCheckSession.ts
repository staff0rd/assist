import { loadConfig } from "../../shared/loadConfig";
import { askQuestionEnabled } from "../askQuestion/askQuestionEnabled";
import { previewAnswerWaitBlocker } from "../askQuestion/previewAnswerWaitBlocker";
import { formatItemId } from "../backlog/formatItemId";
import { daemonCheckSession } from "../sessions/shared/daemonCheckSession";
import { isReviewBacklogPhase } from "../sessions/shared/isReviewBacklogPhase";
import type { SessionBacklogPhase } from "../sessions/shared/SessionBacklogPhase";

function askInChat(reason: string): never {
	console.error(
		`Error: ${reason}; ask the user to perform the check in chat instead.`,
	);
	process.exit(1);
}

function refuseOutsideReview(backlogPhase: SessionBacklogPhase): never {
	const id = formatItemId(backlogPhase.itemId);
	const reviewPhase = backlogPhase.totalPhases ?? "<review-phase>";
	console.error(
		`Error: this session is on phase ${backlogPhase.phase}${backlogPhase.phaseName ? ` (${backlogPhase.phaseName})` : ""} of ${id}; manual checks are raised only in the item's Review phase. Add the check to the item's manual-check list instead: assist backlog update-phase ${id} ${reviewPhase} --add-check "<check>"`,
	);
	process.exit(1);
}

export async function requireCheckSession(): Promise<string> {
	const sessionId = process.env.ASSIST_SESSION_ID;
	if (process.env.ASSIST_SESSION !== "1" || !sessionId)
		askInChat("not running in an assist session");
	const blocker = previewAnswerWaitBlocker();
	if (blocker) askInChat(blocker.replaceAll("\n", " "));
	if (!askQuestionEnabled(loadConfig()))
		askInChat("assist ask-check is disabled (sessions.askQuestion)");
	const state = await daemonCheckSession(sessionId);
	if (state.liveness === "unreachable")
		askInChat(
			`the assist daemon did not respond in time to confirm session ${sessionId} is live, so no preview pane can show the check`,
		);
	if (state.liveness === "not-live")
		askInChat(
			`session ${sessionId} is not live in the assist daemon, so no preview pane can show the check`,
		);
	if (state.backlogPhase && !isReviewBacklogPhase(state.backlogPhase))
		refuseOutsideReview(state.backlogPhase);
	return sessionId;
}
