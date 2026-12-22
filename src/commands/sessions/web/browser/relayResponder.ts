import type { IncomingMessage, ServerResponse } from "node:http";
import { respondJson } from "../../../../shared/web";
import {
	type GrantProgress,
	RELAY_STREAM_TYPE,
	type RelayLine,
} from "../../../extension/browserLink/types";

export function relayResponder(req: IncomingMessage, res: ServerResponse) {
	const streams = req.headers.accept?.includes(RELAY_STREAM_TYPE) === true;
	const writeLine = (line: RelayLine) => res.write(`${JSON.stringify(line)}\n`);

	return {
		onGrant({ state, wants }: GrantProgress): void {
			if (!streams || (state !== "waiting" && state !== "answered")) return;
			if (!res.headersSent)
				res.writeHead(200, { "Content-Type": RELAY_STREAM_TYPE });
			writeLine(
				state === "waiting" ? { waitingTo: wants } : { answered: wants },
			);
		},
		respond(status: number, body: unknown): void {
			if (!res.headersSent) return respondJson(res, status, body);
			writeLine({ status, body });
			res.end();
		},
	};
}
