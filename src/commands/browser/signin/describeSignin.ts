import type {
	SigninField,
	SigninFormResult,
} from "../../extension/browserLink/types";

const NAMES: Record<SigninField, string> = {
	username: "username",
	password: "password",
	code: "one-time code",
};

/** What the agent is told about a sign-in: only how it ended. */
export function describeSignin(result: SigninFormResult): {
	text: string;
	signedIn: boolean;
} {
	const { host } = result;
	switch (result.outcome) {
		case "signed-in":
			return { text: `Signed in to ${host}.`, signedIn: true };
		case "declined":
			return {
				text: `The user declined to sign in to ${host}.`,
				signedIn: false,
			};
		case "refused":
			return {
				text: `Not signed in: ${host} still shows its sign-in form, so it may not have accepted the details.`,
				signedIn: false,
			};
		case "next":
			return {
				text: `Not signed in yet: ${host} now asks for the ${result.fields.map((name) => NAMES[name]).join(" and ")}. Run the command again to ask the user for it.`,
				signedIn: false,
			};
		case "moved":
			return {
				text: `The sign-in to ${host} was submitted and the tab moved to ${result.to}, which assist may not read yet, so it is not known whether it worked.`,
				signedIn: false,
			};
		case "unclear":
			return {
				text: `The sign-in to ${host} was submitted, but the page asks for nothing more and does not show that it worked. Check the page.`,
				signedIn: false,
			};
	}
}
