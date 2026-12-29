import { inWebSession } from "../../sessions/shared/inWebSession";
import { fillFromOnePassword } from "./fillFromOnePassword";
import type { SigninOptions } from "./SigninOptions";
import { signinFromPane } from "./signinFromPane";

/** Asks the user for the details in a web session. Elsewhere, fills them in from 1Password. */
export const browserSignin = (options: SigninOptions): Promise<void> =>
	inWebSession() ? signinFromPane(options) : fillFromOnePassword(options);
