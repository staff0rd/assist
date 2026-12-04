import { randomUUID } from "node:crypto";
import { formatAskCheckAnswer } from "./askCheck/formatAskCheckAnswer";
import { formatCheckDismissal } from "./askCheck/formatCheckDismissal";
import { rejectInvalidCheck } from "./askCheck/rejectInvalidCheck";
import { requireCheckSession } from "./askCheck/requireCheckSession";
import { readJsonPayload } from "./backlog/readJsonPayload";
import { askCheckInputSchema } from "./sessions/shared/askCheckInputSchema";
import { autoAnsweredBy } from "./sessions/shared/autoAnsweredBy";
import { awaitPreviewApproval } from "./sessions/shared/awaitPreviewApproval";

export async function askCheck(options: { json: string }): Promise<void> {
	const check = await readJsonPayload(
		options.json,
		askCheckInputSchema,
		"manual check",
	);
	rejectInvalidCheck(check);
	const sessionId = await requireCheckSession();

	const decision = await awaitPreviewApproval(
		check.title,
		{
			sessionId,
			requestId: randomUUID(),
			title: check.title,
			body: JSON.stringify(check),
			prNumber: null,
			kind: "check",
		},
		{ rejectIsOutcome: true },
	);

	if (decision.decision === "reject") {
		console.error(formatCheckDismissal(decision.answers));
		process.exit(1);
	}
	console.log(
		formatAskCheckAnswer(
			check.title,
			decision.answers ?? {},
			autoAnsweredBy(decision),
		),
	);
}
