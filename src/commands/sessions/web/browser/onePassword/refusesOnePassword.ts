import type { IncomingMessage, ServerResponse } from "node:http";
import { respondJson } from "../../../../../shared/web";
import { refusesSigninOrigin } from "../refusesSigninOrigin";
import { isOnThisComputer } from "./isOnThisComputer";

/** Refuses to use this computer's 1Password for anything but assist's own page open on it. */
export async function refusesOnePassword(
	req: IncomingMessage,
	res: ServerResponse,
): Promise<boolean> {
	if (refusesSigninOrigin(req, res)) return true;
	if (await isOnThisComputer(req)) return false;
	respondJson(res, 403, {
		error: "1Password can only be used from a browser on the same computer",
	});
	return true;
}
