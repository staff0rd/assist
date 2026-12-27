import type { Pending } from "./takePending";

/** The requests that one browser has not answered yet. */
export function pendingOn<S>(pending: Map<string, Pending<S>>, ws: S) {
	return [...pending]
		.filter(([, entry]) => entry.ws === ws)
		.map(([id, { owner }]) => ({ id, owner }));
}
