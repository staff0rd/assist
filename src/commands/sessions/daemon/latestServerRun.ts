import type { Session } from "./createSession";

type ServerRunLookup = { run?: Session; liveGroups?: string[] };

function isLive(s: Session): boolean {
	return s.status !== "done" && s.status !== "error";
}

export function latestServerRun(
	sessions: Map<string, Session>,
	origin: string,
	group?: string,
): ServerRunLookup {
	const runs = [...sessions.values()].filter(
		(s) =>
			s.server &&
			s.serverOrigin === origin &&
			(group === undefined || s.serverGroup === group),
	);
	const live = runs.filter(isLive);
	if (live.length > 1 && group === undefined)
		return {
			liveGroups: [...new Set(live.map((s) => s.serverGroup ?? "default"))],
		};
	if (live.length > 0) return { run: live[0] };
	let latest: Session | undefined;
	for (const s of runs)
		if (!latest || s.startedAt > latest.startedAt) latest = s;
	return { run: latest };
}
