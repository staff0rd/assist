import { loadConfig } from "../../shared/loadConfig";
import { daemonSessionLiveness } from "../sessions/shared/daemonSessionLiveness";
import { askQuestionEnabled } from "./askQuestionEnabled";

function useBuiltIn(reason: string): never {
	console.error(`Error: ${reason}; use the built-in AskUserQuestion tool.`);
	process.exit(1);
}

export async function requireQuestionSession(): Promise<string> {
	const sessionId = process.env.ASSIST_SESSION_ID;
	if (process.env.ASSIST_SESSION !== "1" || !sessionId)
		useBuiltIn("not running in an assist session");
	if (!askQuestionEnabled(loadConfig()))
		useBuiltIn("assist ask-question is disabled (sessions.askQuestion)");
	const liveness = await daemonSessionLiveness(sessionId);
	if (liveness === "unreachable")
		useBuiltIn(
			`the assist daemon did not respond in time to confirm session ${sessionId} is live, so no preview pane can show the form`,
		);
	if (liveness === "not-live")
		useBuiltIn(
			`session ${sessionId} is not live in the assist daemon, so no preview pane can show the form`,
		);
	return sessionId;
}
