import type { SigninField, SigninOutcome } from "./types";

/** What the fields a page still shows say about the ones that were sent; undefined while it shows the same form, which it may yet replace. */
export function signinVerdict(
	sent: SigninField[],
	shown: SigninField[],
): SigninOutcome | undefined {
	const onlyUsername = sent.every((name) => name === "username");
	// why: a signed-in page can have an email box of its own, such as a newsletter's
	const left = onlyUsername
		? shown
		: shown.filter((name) => name !== "username");
	const next = left.filter((name) => !sent.includes(name));
	if (next.length > 0) return { outcome: "next", fields: next };
	if (left.length > 0) return undefined;
	return { outcome: onlyUsername ? "unclear" : "signed-in" };
}
