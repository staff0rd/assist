import type { IncomingMessage, ServerResponse } from "node:http";
import { respondJson } from "../../../../shared/web";
import { isAllowedSocketOrigin } from "../isAllowedSocketOrigin";
import { readJsonBody } from "../readJsonBody";
import { browserLink } from "./browserLink";
import { parseSigninSubmission } from "./parseSigninSubmission";

const SUBMIT_TIMEOUT_MS = 60_000;

/** Takes sign-in details from assist's own pages and sends them straight to Firefox. They are never logged, stored or echoed. */
export async function submitBrowserSignin(
	req: IncomingMessage,
	res: ServerResponse,
): Promise<void> {
	if (!req.headers.origin || !isAllowedSocketOrigin(req))
		return respondJson(res, 403, {
			error: "sign-in details are only taken from the preview pane",
		});
	// why: the parser's own error quotes the body
	const submission = parseSigninSubmission(
		await readJsonBody(req).catch(() => undefined),
	);
	if (!submission)
		return respondJson(res, 400, { error: "Invalid sign-in details" });
	try {
		const reply = await browserLink.submitSignin(
			submission.request,
			submission.values,
			SUBMIT_TIMEOUT_MS,
		);
		console.log(
			`browser link: sign-in sent from the preview pane${reply.ok ? "" : `, not taken: ${reply.error}`}`,
		);
		if (reply.ok) return respondJson(res, 200, { ok: true });
		respondJson(res, 409, { error: reply.error });
	} catch (error) {
		const { message, status = 502 } = error as Error & { status?: number };
		console.log(`browser link: sign-in not sent: ${message}`);
		respondJson(res, status, { error: message });
	}
}
