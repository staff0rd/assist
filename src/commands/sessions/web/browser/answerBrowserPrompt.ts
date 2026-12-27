import { respondJson } from "../../../../shared/web";
import type { PromptAnswer } from "../../../extension/browserLink/types";
import { browserLink } from "./browserLink";
import { cliOnly } from "./cliOnly";

const ANSWER_TIMEOUT_MS = 10_000;

const ANSWERS: PromptAnswer[] = ["allow", "run", "allow-hour", "deny", "close"];

export const answerBrowserPrompt = cliOnly(async (body, _req, res) => {
	const { id, answer: given } = (body ?? {}) as Record<string, unknown>;
	const answer = ANSWERS.find((known) => known === given);
	if (typeof id !== "string" || !answer)
		return respondJson(res, 400, { error: "Invalid prompt answer" });
	const reply = await browserLink
		.answerPrompt(id, answer, ANSWER_TIMEOUT_MS)
		.catch((error: Error) => ({ ok: false as const, error: error.message }));
	console.log(
		`browser link: prompt answered from the preview pane: ${answer}${reply.ok ? "" : `, not taken: ${reply.error}`}`,
	);
	if (reply.ok) return respondJson(res, 200, { ok: true });
	respondJson(res, 502, { error: reply.error });
});
