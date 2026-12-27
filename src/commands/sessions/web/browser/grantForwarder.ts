import type {
	BrowserIdentity,
	BrowserRequest,
	GrantProgress,
} from "../../../extension/browserLink/types";
import type { OnGrant } from "./createGrantListeners";
import { relayedAsk } from "./relayedAsk";

/** Passes a prompt's progress on. `setLimit`, given for a request that waits until the user answers, stops its time limit meanwhile. */
export function grantForwarder(
	browser: BrowserIdentity,
	request: BrowserRequest,
	onGrant: OnGrant | undefined,
	setLimit?: (limited: boolean) => void,
) {
	return (progress: GrantProgress & { id: string }): void => {
		if (progress.state === "waiting") setLimit?.(false);
		if (progress.state === "answered") setLimit?.(true);
		onGrant?.({ ...progress, ask: relayedAsk(progress, browser, request) });
	};
}
