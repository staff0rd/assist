import type {
	BrowserIdentity,
	BrowserRequest,
	GrantProgress,
	RelayedAsk,
} from "../../../extension/browserLink/types";
import { asksForGrant } from "./asksForGrant";

/** What an open prompt is about; undefined unless one is waiting. */
export function relayedAsk(
	{ state, wants, ask }: GrantProgress,
	browser: BrowserIdentity,
	request: BrowserRequest,
): RelayedAsk | undefined {
	if (state !== "waiting") return undefined;
	const from = {
		browser,
		// why: the daemon's run of the command reads its file again, which may have changed since
		...(request.op === "run" &&
			!asksForGrant(wants) && { script: request.code }),
	};
	return ask ? { ...ask, ...from } : { remote: false, outdated: true, ...from };
}
