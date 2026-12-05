import { loadConfig } from "../../shared/loadConfig";
import { askQuestionEnabled } from "../askQuestion/askQuestionEnabled";
import { defersPreviewWait } from "../sessions/shared/defersPreviewWait";
import { inWebSession } from "../sessions/shared/inWebSession";
import { daemonSessionLiveness } from "../sessions/shared/daemonSessionLiveness";
import { previewWaitInstruction } from "../sessions/shared/previewWaitInstruction";
import type { HookDecision } from "./resolvePermission";

export async function findAskQuestionDeny(
	questionsJson: string,
): Promise<HookDecision | undefined> {
	if (!inWebSession()) return undefined;
	if (!askQuestionEnabled(loadConfig())) return undefined;
	const liveness = await daemonSessionLiveness(
		process.env.ASSIST_SESSION_ID as string,
	);
	if (liveness !== "live") return undefined;
	return {
		permissionDecision: "deny",
		permissionDecisionReason: `Do not use AskUserQuestion in assist sessions: the user answers from the web preview pane, which cannot drive the terminal prompt. Write the same input as JSON to a scratch file and run \`assist ask-question --json - < <file>\` ${previewWaitInstruction(defersPreviewWait())}. It prints the same answer text AskUserQuestion would. The input to write:\n${questionsJson}`,
	};
}
