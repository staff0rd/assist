import { browserLink } from "./browserLink";
import type { SigninSubmission } from "./parseSigninSubmission";

const SUBMIT_TIMEOUT_MS = 60_000;

export type SigninSent = {
	status: number;
	body: { ok: true } | { error: string };
};

/** Sends the details to the Firefox whose request on this web server they are for. They are never logged. */
export async function sendSigninToFirefox(
	submission: SigninSubmission,
): Promise<SigninSent> {
	try {
		const reply = await browserLink.submitSignin(submission, SUBMIT_TIMEOUT_MS);
		console.log(
			`browser link: sign-in sent from the preview pane${reply.ok ? "" : `, not taken: ${reply.error}`}`,
		);
		if (reply.ok) return { status: 200, body: { ok: true } };
		return { status: 409, body: { error: reply.error } };
	} catch (error) {
		const { message, status = 502 } = error as Error & { status?: number };
		console.log(`browser link: sign-in not sent: ${message}`);
		return { status, body: { error: message } };
	}
}
