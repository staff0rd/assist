import type {
	BrowserIdentity,
	GrantProgress,
	RelayedAsk,
} from "../../../extension/browserLink/types";

/** What an open prompt is about; undefined unless one is waiting. */
export function relayedAsk(
	{ state, ask }: GrantProgress,
	browser: BrowserIdentity,
): RelayedAsk | undefined {
	if (state !== "waiting") return undefined;
	return ask ? { ...ask, browser } : { remote: false, outdated: true, browser };
}
