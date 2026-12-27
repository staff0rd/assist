import type { RunDecision } from "./types";

/** Settles each panel this page is showing, by its approval id. */
export const openRunApprovals = new Map<
	string,
	(decision: RunDecision) => void
>();
