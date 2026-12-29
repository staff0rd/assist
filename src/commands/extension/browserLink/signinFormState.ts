import type { SigninField } from "./types";

/** What this page remembers of its sign-in: elements only, never what was typed. */
export const signinFormState = {
	/** The fields that the command named by ref. */
	named: new Map<SigninField, HTMLElement>(),
	/** The fields that were typed into, including those the page has since hidden. */
	filled: new Map<SigninField, HTMLElement>(),
	/** The fields to submit next. */
	sending: [] as SigninField[],
};
