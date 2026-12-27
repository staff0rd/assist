import { respondJson } from "../../../../shared/web";
import {
	RUN_APPROVAL_TIMEOUT_MS,
	SITE_GRANT_TIMEOUT_MS,
} from "../../../extension/browserLink/types";
import { browserLink } from "./browserLink";
import { cliOnly } from "./cliOnly";
import { parseBrowserChoice } from "./parseBrowserChoice";
import { parseBrowserRequest } from "./parseBrowserRequest";
import type { OnGrant } from "./createGrantListeners";
import { grantLine } from "./grantLine";
import { heldRequests } from "./heldRequests";
import { relayResponder } from "./relayResponder";

const RELAY_TIMEOUT_MS = SITE_GRANT_TIMEOUT_MS + 30_000;
const RUN_RELAY_TIMEOUT_MS = RELAY_TIMEOUT_MS + RUN_APPROVAL_TIMEOUT_MS;

export const browserRelay = cliOnly(async (body, req, res) => {
	const request = parseBrowserRequest(body);
	const choice = parseBrowserChoice(body);
	if (!request || !choice) {
		respondJson(res, 400, { error: "Invalid browser request" });
		return;
	}
	const responder = relayResponder(req, res);
	// why: with no time limit, a prompt must not outlive every command that waits on it
	const held = request.untilAnswered ? heldRequests.open(responder) : undefined;
	if (held) res.on("close", held.left);
	const { write } = held ?? responder;
	const onGrant: OnGrant = (progress) => {
		const line = grantLine(progress);
		if (line)
			write("waitingTo" in line && held ? { ...line, held: true } : line);
	};
	try {
		const timeoutMs =
			request.op === "run" ? RUN_RELAY_TIMEOUT_MS : RELAY_TIMEOUT_MS;
		const body = await browserLink.request(request, timeoutMs, choice, onGrant);
		write({ status: 200, body });
	} catch (error) {
		const status = (error as { status?: number }).status ?? 500;
		const message = error instanceof Error ? error.message : String(error);
		write({ status, body: { error: message } });
	}
});
