import { useCallback, useEffect, useMemo, useState } from "react";
import { reportCaughtError } from "../../../../clientFailures/reportCaughtError";
import { LOCAL_NODE, type MergedRepo } from "../../../../mergeRepos";
import { fetchSessionPins } from "./fetchSessionPins";
import { findRepo } from "../../../../findRepo";

/** Looks up each repo's `sessions.node` from its local clone's config. */
export function useSessionPins(merged: MergedRepo[]) {
	const localCwds = useMemo(
		() =>
			merged
				.map((repo) => repo.clones[LOCAL_NODE])
				.filter((cwd): cwd is string => !!cwd)
				.sort(),
		[merged],
	);
	const query = localCwds.join("\n");
	const [pins, setPins] = useState<Record<string, string>>({});

	useEffect(() => {
		const cwds = query ? query.split("\n") : [];
		if (!cwds.length) return;
		const controller = new AbortController();
		fetchSessionPins(cwds, controller.signal)
			.then(setPins)
			.catch((error: unknown) => {
				if (!controller.signal.aborted)
					reportCaughtError(error, "session pins");
			});
		return () => controller.abort();
	}, [query]);

	return useCallback(
		(cwd: string) => {
			const local = findRepo(merged, cwd)?.clones[LOCAL_NODE] ?? cwd;
			return pins[local];
		},
		[merged, pins],
	);
}
