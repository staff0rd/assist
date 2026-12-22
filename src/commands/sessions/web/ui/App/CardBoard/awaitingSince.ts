import { activeBrowserPrompt } from "../../displayStatus";
import type { SessionInfo } from "../../types";

export function awaitingSince(session: SessionInfo): number {
	const prompt = activeBrowserPrompt(session);
	if (prompt) return prompt.since;
	if (session.waitingSince) return session.waitingSince;
	const echoed = session.lastEchoAt ? Date.parse(session.lastEchoAt) : NaN;
	return Number.isNaN(echoed) ? session.startedAt : echoed;
}
