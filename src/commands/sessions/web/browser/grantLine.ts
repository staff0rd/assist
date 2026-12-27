import type { RelayLine } from "../../../extension/browserLink/types";
import type { OnGrant } from "./createGrantListeners";

/** What the waiting command is told about a prompt's progress, if anything. */
export function grantLine({
	state,
	wants,
	id,
	ask,
}: Parameters<OnGrant>[0]): RelayLine | undefined {
	if (state === "waiting") return { waitingTo: wants, id, ask };
	return state === "answered" ? { answered: wants } : undefined;
}
