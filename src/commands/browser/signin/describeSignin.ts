import type { SigninFormResult } from "../../extension/browserLink/types";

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
		case "moved":
			return {
				text: `The sign-in to ${host} was submitted and the tab moved to ${result.to}, which assist may not read yet, so it is not known whether it worked.`,
				signedIn: false,
			};
		case "unclear":
			return {
				text: `The sign-in to ${host} was submitted, but the page shows neither that it worked nor a username, password or one-time code field to fill next. Read the page to see what it asks for.`,
				signedIn: false,
			};
	}
}
