import type { IncomingMessage, ServerResponse } from "node:http";
import { respondJson } from "../../../../shared/web";
import { readJsonBody } from "../readJsonBody";
import { parseSigninSubmission } from "./parseSigninSubmission";
import { refusesSigninOrigin } from "./refusesSigninOrigin";
import { sendSigninToFirefox } from "./sendSigninToFirefox";

/** Takes sign-in details from assist's own pages and sends them straight to Firefox. They are never logged, stored or echoed. */
export async function submitBrowserSignin(
	req: IncomingMessage,
	res: ServerResponse,
): Promise<void> {
	if (refusesSigninOrigin(req, res)) return;
	// why: the parser's own error quotes the body
	const submission = parseSigninSubmission(
		await readJsonBody(req).catch(() => undefined),
	);
	if (!submission)
		return respondJson(res, 400, { error: "Invalid sign-in details" });
	const { status, body } = await sendSigninToFirefox(submission);
	respondJson(res, status, body);
}
