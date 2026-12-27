import { openPrompts } from "./openPrompts";
import type { AnswerPromptMessage, BrowserReply } from "./types";

export async function answerPrompt({
	prompt,
	answer,
}: AnswerPromptMessage): Promise<BrowserReply> {
	const give = openPrompts.answerer(prompt);
	if (!give) return { ok: false, error: "no such prompt is open" };
	await give(answer);
	return { ok: true, result: { tabUrl: "" } };
}
