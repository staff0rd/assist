import type { RelayedAsk } from "../extension/browserLink/types";

/** Completes "The user is being asked to …". */
export const askedOf = (wants: string, ask: RelayedAsk | undefined): string =>
	ask?.signin
		? `${wants}, in the session's web preview pane`
		: `let assist ${wants}, in the session's web preview pane and in Firefox`;
