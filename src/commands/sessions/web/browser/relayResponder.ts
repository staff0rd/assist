import type { IncomingMessage, ServerResponse } from "node:http";
import { respondJson } from "../../../../shared/web";
import {
	RELAY_STREAM_TYPE,
	type RelayLine,
} from "../../../extension/browserLink/types";
import type { RelayListener } from "./HeldRequest";

// why: the CLI's fetch gives up on a response that sends nothing for 5 minutes
const STILL_OPEN_MS = 30_000;

/** Answers with one JSON body, or, once the user is asked, with a line for each step. */
export function relayResponder(
	req: IncomingMessage,
	res: ServerResponse,
): RelayListener {
	const streams = req.headers.accept?.includes(RELAY_STREAM_TYPE) === true;
	const send = (text: string) => {
		if (!res.writableEnded && !res.destroyed) res.write(text);
	};

	function startStream(): void {
		res.writeHead(200, { "Content-Type": RELAY_STREAM_TYPE });
		const timer = setInterval(() => send("\n"), STILL_OPEN_MS);
		res.on("close", () => clearInterval(timer));
	}

	return {
		write(line: RelayLine): void {
			const ends = "status" in line || "handedOver" in line;
			if ("status" in line && !res.headersSent)
				return respondJson(res, line.status, line.body);
			if (!streams) return;
			if (!res.headersSent) startStream();
			send(`${JSON.stringify(line)}\n`);
			if (ends) res.end();
		},
	};
}
