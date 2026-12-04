import type { SessionInfo } from "../../../types";

type WrapUpTally = {
	closed: number;
	leftovers: number;
	wrappingUp: number;
	unreachable: number;
};

function nodeOf(id: string): string | undefined {
	const at = id.indexOf(":");
	return at > 0 ? id.slice(0, at) : undefined;
}

/* why: a dropped link empties its node's sessions from the list, so a
 * participant missing there is unreachable, not closed. */
export function wrapUpTally(
	participants: string[],
	sessions: SessionInfo[],
	offlineNodes: ReadonlySet<string> = new Set(),
): WrapUpTally {
	const byId = new Map(sessions.map((s) => [s.id, s]));
	const tally = { closed: 0, leftovers: 0, wrappingUp: 0, unreachable: 0 };
	for (const id of participants) {
		const session = byId.get(id);
		const node = nodeOf(id);
		if (!session && node && offlineNodes.has(node)) tally.unreachable++;
		else if (!session) tally.closed++;
		else if (session.wrapUp) tally.wrappingUp++;
		else if (session.leftovers?.length) tally.leftovers++;
	}
	return tally;
}

/* why: right after a start the daemon has not yet broadcast any session as
 * wrapping up, so a fresh run counts as active until the grace has passed. */
const startGraceMs = 15_000;

export function isWrapUpActive(
	tally: WrapUpTally,
	startedAt: number,
	now = Date.now(),
): boolean {
	return (
		tally.wrappingUp > 0 ||
		tally.leftovers > 0 ||
		now - startedAt < startGraceMs
	);
}
