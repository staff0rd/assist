import type { IncomingMessage, ServerResponse } from "node:http";
import { respondJson } from "../../../../shared/web";
import {
	RUN_APPROVAL_TIMEOUT_MS,
	SITE_GRANT_TIMEOUT_MS,
} from "../../../extension/browserLink/types";
import { readJsonBody } from "../readJsonBody";
import { browserLink } from "./browserLink";
import { parseBrowserRequest } from "./parseBrowserRequest";
import { relayResponder } from "./relayResponder";

const RELAY_TIMEOUT_MS = SITE_GRANT_TIMEOUT_MS + 30_000;
const RUN_RELAY_TIMEOUT_MS = RELAY_TIMEOUT_MS + RUN_APPROVAL_TIMEOUT_MS;

export async function browserRelay(
	req: IncomingMessage,
	res: ServerResponse,
): Promise<void> {
	if (req.headers.origin) {
		respondJson(res, 403, { error: "browser relay is CLI-only" });
		return;
	}
	const body = await readJsonBody(req).catch(() => undefined);
	const request = parseBrowserRequest(body);
	const choice = (body as { browser?: unknown } | undefined)?.browser;
	if (!request || (choice !== undefined && typeof choice !== "string")) {
		respondJson(res, 400, { error: "Invalid browser request" });
		return;
	}
	const { onGrant, respond } = relayResponder(req, res);
	try {
		const timeoutMs =
			request.op === "run" ? RUN_RELAY_TIMEOUT_MS : RELAY_TIMEOUT_MS;
		respond(
			200,
			await browserLink.request(request, timeoutMs, choice, onGrant),
		);
	} catch (error) {
		const status = (error as { status?: number }).status ?? 500;
		respond(status, {
			error: error instanceof Error ? error.message : String(error),
		});
	}
}
