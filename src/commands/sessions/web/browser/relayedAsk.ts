import type {
	BrowserIdentity,
	GrantProgress,
	RelayedAsk,
} from "../../../extension/browserLink/types";
import { asksForGrant } from "./asksForGrant";

/** What an open site or screenshot prompt is about; undefined for anything else. */
export function relayedAsk(
	{ state, ask, wants }: GrantProgress,
	browser: BrowserIdentity,
): RelayedAsk | undefined {
	if (state !== "waiting") return undefined;
	if (ask) return { ...ask, browser };
	return asksForGrant(wants)
		? { remote: false, outdated: true, browser }
		: undefined;
}
