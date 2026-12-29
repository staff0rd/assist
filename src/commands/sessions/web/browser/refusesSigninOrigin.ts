import type { IncomingMessage, ServerResponse } from "node:http";
import { respondJson } from "../../../../shared/web";
import { isAllowedSocketOrigin } from "../isAllowedSocketOrigin";

/** Refuses sign-in details that did not come from one of assist's own pages. */
export function refusesSigninOrigin(
	req: IncomingMessage,
	res: ServerResponse,
): boolean {
	if (req.headers.origin && isAllowedSocketOrigin(req)) return false;
	respondJson(res, 403, {
		error: "sign-in details are only taken from the preview pane",
	});
	return true;
}
