import type { SigninField, SigninOutcome, SigninPage } from "./types";

type SentForm = {
	sent: SigninField[];
	/** The site it was sent to. */
	origin: string;
	/** The username fields filled on the way here. */
	usernameBoxes: string[];
};

const isSecret = (name: SigninField): boolean => name !== "username";

/** The fields that are part of a sign-in. A signed-in page can have an email box of its own, such as a newsletter's. */
function signinFields(form: SentForm, page: SigninPage): SigninField[] {
	const elsewhere = page.origin !== form.origin;
	const asksUsername =
		!form.sent.some(isSecret) ||
		(elsewhere && page.fields.some(isSecret)) ||
		(!!page.usernameBox && form.usernameBoxes.includes(page.usernameBox));
	return asksUsername ? page.fields : page.fields.filter(isSecret);
}

/** What a page says about the form that was sent. Not `settled` while the site may yet replace what it shows. */
export function signinVerdict(
	form: SentForm,
	page: SigninPage,
): { outcome: SigninOutcome; settled: boolean } {
	const { sent } = form;
	const left = signinFields(form, page);
	const next =
		page.origin === form.origin
			? left.filter((name) => !sent.includes(name))
			: left;
	// why: a site can refuse a password by going back to its username page
	const backAtStart = next.length > 0 && !next.some(isSecret);
	if (next.length > 0 && !(backAtStart && page.origin === form.origin))
		return { outcome: { outcome: "next", fields: next, page }, settled: true };
	if (left.length > 0)
		return {
			outcome: { outcome: "refused", fields: left, page, sent },
			settled: false,
		};
	return sent.some(isSecret) && !page.midway
		? { outcome: { outcome: "signed-in" }, settled: true }
		: { outcome: { outcome: "unclear" }, settled: false };
}
