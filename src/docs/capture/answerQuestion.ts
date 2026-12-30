import type { CaptureAnsweredQuestion } from "../handoffStepSchemas";
import type { CaptureHome } from "./createCaptureHome";
import { requestDaemon } from "./requestDaemon";
import { runAssist } from "./runAssist";
import { sessionIdFor } from "./sessionIdFor";

const OPEN_MS = 4_000;
const DELIVER_MS = 2_000;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function answerQuestion(
	capture: CaptureHome,
	{ session, questions, answers }: CaptureAnsweredQuestion,
): Promise<void> {
	const sessionId = sessionIdFor(capture, session);
	await requestDaemon(
		capture.home,
		{
			type: "defer-command",
			sessionId,
			argv: ["ask-question", "--json", "-"],
			stdin: JSON.stringify({ questions }),
			cwd: capture.sandbox,
			env: {
				...capture.env,
				ASSIST_SESSION: "1",
				ASSIST_SESSION_ID: sessionId,
			},
		},
		"defer-command-result",
	);
	await wait(OPEN_MS);
	runAssist(capture, [
		"sessions",
		"decide",
		sessionId,
		...answers.flatMap((answer) => ["--answer", answer]),
	]);
	await wait(DELIVER_MS);
}
