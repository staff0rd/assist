import { daemonSessionLiveness } from "../sessions/shared/daemonSessionLiveness";

export async function designReviewSessionId(): Promise<string | undefined> {
	const sessionId = process.env.ASSIST_SESSION_ID;
	if (process.env.ASSIST_SESSION !== "1" || !sessionId) return undefined;
	return (await daemonSessionLiveness(sessionId)) === "live"
		? sessionId
		: undefined;
}
