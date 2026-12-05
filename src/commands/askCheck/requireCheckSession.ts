import { loadConfig } from "../../shared/loadConfig";
import { askQuestionEnabled } from "../askQuestion/askQuestionEnabled";
import { previewAnswerWaitBlocker } from "../askQuestion/previewAnswerWaitBlocker";
import { daemonSessionLiveness } from "../sessions/shared/daemonSessionLiveness";

function askInChat(reason: string): never {
	console.error(
		`Error: ${reason}; ask the user to perform the check in chat instead.`,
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
	const liveness = await daemonSessionLiveness(sessionId);
	if (liveness === "unreachable")
		askInChat(
			`the assist daemon did not respond in time to confirm session ${sessionId} is live, so no preview pane can show the check`,
		);
	if (liveness === "not-live")
		askInChat(
			`session ${sessionId} is not live in the assist daemon, so no preview pane can show the check`,
		);
	return sessionId;
}
