import type { browserApi } from "./browserApi";
import {
	BROWSER_RUN_ANSWER_TYPE,
	MAIN_FRAME_ID,
	type PromptAnswer,
	type RunAnswerMessage,
	type RunDecision,
} from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const DECISIONS: Partial<Record<PromptAnswer, RunDecision>> = {
	run: "run",
	"allow-hour": "allow",
	deny: "declined",
	close: "closed",
};

/** Settles the panel on the page with an answer given outside Firefox. */
export async function answerRunApproval(
	api: Api,
	tabId: number,
	approval: string,
	answer: PromptAnswer,
	onNotTaken: () => void,
): Promise<void> {
	const decision = DECISIONS[answer];
	// why: an older pane offers a plain Allow without showing the script
	if (!decision) throw new Error("that answer is not one for a script");
	const message: RunAnswerMessage = {
		type: BROWSER_RUN_ANSWER_TYPE,
		approval,
		decision,
	};
	const taken = await api.tabs
		.sendMessage(tabId, message, { frameId: MAIN_FRAME_ID })
		.catch(() => undefined);
	if (taken === true) return;
	onNotTaken();
	throw new Error("the prompt was already answered");
}
