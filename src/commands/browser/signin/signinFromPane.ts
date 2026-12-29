import chalk from "chalk";
import { updateExtensionHint } from "../login/updateExtensionHint";
import { requestBrowser } from "../requestBrowser";
import { describeSignin } from "./describeSignin";
import type { SigninOptions } from "./SigninOptions";
import { signinPlace } from "./signinPlace";

async function askUser(options: SigninOptions) {
	// why: the extension finds the embedded page itself, as part of the request that asks the user
	const { takesForm, loginItemId } = await signinPlace({
		...options,
		frame: undefined,
	});
	if (!takesForm)
		throw new Error(
			`the assist extension in this Firefox is too old to take a sign-in from the preview pane, so the user was not asked. ${updateExtensionHint}`,
		);
	const reply = await requestBrowser(options, {
		op: "signin-form",
		url: options.url,
		doing: options.doing,
		frame: options.frame,
		usernameRef: options.usernameRef,
		passwordRef: options.passwordRef,
		codeRef: options.codeRef,
		item: options.item ?? loginItemId,
	});
	if (!reply.ok) throw new Error(reply.error);
	return describeSignin(reply.result);
}

/** Has the user sign in from the session's preview pane. This process never holds the details, only what became of them. */
export async function signinFromPane(options: SigninOptions): Promise<void> {
	const { text, signedIn } = await askUser(options).catch((error: Error) => ({
		text: `Error: ${error.message}`,
		signedIn: false,
	}));
	if (signedIn) return console.log(text);
	console.error(chalk.red(text));
	process.exit(1);
}
