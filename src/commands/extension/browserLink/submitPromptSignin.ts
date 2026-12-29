import { openPrompts } from "./openPrompts";
import type { BrowserReply, SubmitSigninMessage } from "./types";

/** Hands the user's details to the open sign-in request, and answers once the site has been sent them. */
export async function submitPromptSignin({
	prompt,
	values,
}: SubmitSigninMessage): Promise<BrowserReply> {
	const submit = openPrompts.submitter(prompt);
	if (!submit)
		return { ok: false, error: "that sign-in request is no longer open" };
	await submit(values);
	return { ok: true, result: { tabUrl: "" } };
}
