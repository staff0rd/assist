import { assistResumeArgs } from "./assistResumeArgs";
import {
	conversationResumeOutcome,
	type ResumeOutcome,
} from "./conversationResumeOutcome";
import type { Session } from "./createSession";
import {
	interactiveRespawnPlan,
	type RespawnPlan,
} from "./interactiveRespawnPlan";
import { spawnAssistProcess } from "./spawnAssistProcess";

function resumeEnv(
	idle: boolean,
	prompt: string | undefined,
): Record<string, string> | undefined {
	if (idle) return { ASSIST_RESUME_IDLE: "1" };
	return prompt ? { ASSIST_RESUME_PROMPT: prompt } : undefined;
}

export function respawnPlan(
	session: Session,
	fresh = false,
	resumePrompt?: string,
): RespawnPlan | null {
	const { commandType, cwd, assistArgs } = session;
	if (commandType === "claude")
		return interactiveRespawnPlan(session, fresh, resumePrompt);
	if (commandType === "assist" && assistArgs) {
		const idle = !fresh && !resumePrompt && session.status === "waiting";
		let resume: ResumeOutcome | undefined;
		return {
			spawn: () => {
				if (fresh) {
					session.claudeSessionId = undefined;
					session.harnessSessionId = undefined;
				}
				resume = fresh ? undefined : conversationResumeOutcome(session);
				return spawnAssistProcess(
					assistResumeArgs({ assistArgs, resumeSessionId: resume?.id }),
					cwd,
					session.id,
					resumeEnv(idle, resumePrompt),
				);
			},
			status: idle ? "waiting" : "running",
			resumeOutcome: () => resume,
		};
	}
	return null;
}
