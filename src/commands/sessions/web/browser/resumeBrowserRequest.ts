import { respondJson } from "../../../../shared/web";
import { cliOnly } from "./cliOnly";
import { heldRequests } from "./heldRequests";
import { relayResponder } from "./relayResponder";

export const resumeBrowserRequest = cliOnly((body, req, res) => {
	const id = (body as { id?: unknown } | undefined)?.id;
	if (typeof id !== "string")
		return respondJson(res, 400, { error: "Invalid resume request" });
	const held = heldRequests.resume(id, relayResponder(req, res));
	if (!held)
		return respondJson(res, 404, {
			error:
				"the assist web server no longer has this request open, so its result is lost; check the page before running the command again",
		});
	res.on("close", held.left);
});
