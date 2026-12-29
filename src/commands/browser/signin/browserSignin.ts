import { inWebSession } from "../../sessions/shared/inWebSession";
import { fillFromOnePassword } from "./fillFromOnePassword";
import type { SigninOptions } from "./SigninOptions";
import { signinFromPane } from "./signinFromPane";

// why: the form in the preview pane does not take these yet
const fitsForm = (options: SigninOptions): boolean =>
	[
		options.frame,
		options.usernameRef,
		options.passwordRef,
		options.codeRef,
	].every((value) => value === undefined);

/** Asks the user for the details in a web session. Elsewhere, fills them in from 1Password. */
export const browserSignin = (options: SigninOptions): Promise<void> =>
	inWebSession() && fitsForm(options)
		? signinFromPane(options)
		: fillFromOnePassword(options);
