import { useEffect, useMemo, useState } from "react";
import type { CloneBaseRepo } from "../../../shared/CloneBaseRepo";
import { reportCaughtError } from "../clientFailures/reportCaughtError";
import { LOCAL_NODE } from "../mergeRepos";
import type { HistoricalSession, NodesState } from "../types";
import { fetchCloneBaseRepos } from "./useCloneBaseRepos/fetchCloneBaseRepos";

const NODE_SEPARATOR = "\0";

const joinNames = (links: NodesState["links"]) =>
	links.map((link) => link.name).join(NODE_SEPARATOR);

const splitNames = (names: string) =>
	names ? names.split(NODE_SEPARATOR) : [];

export function useCloneBaseRepos(
	history: HistoricalSession[],
	nodes: NodesState | null,
): CloneBaseRepo[] {
	const [byNode, setByNode] = useState<Record<string, CloneBaseRepo[]>>({});
	const links = nodes?.links ?? [];
	const linked = joinNames(links);
	const connected = joinNames(
		links.filter((link) => link.state === "connected"),
	);

	useEffect(() => {
		// Refetch whenever history refreshes so newly cloned repos appear.
		void history;
		const controller = new AbortController();
		for (const node of [LOCAL_NODE, ...splitNames(connected)]) {
			fetchCloneBaseRepos(node || undefined, controller.signal)
				.then((repos) => {
					if (repos && !controller.signal.aborted)
						setByNode((prev) => ({ ...prev, [node]: repos }));
				})
				.catch((error: unknown) => {
					if (!controller.signal.aborted)
						reportCaughtError(
							error,
							node ? `clone base repos on ${node}` : "clone base repos",
						);
				});
		}
		return () => controller.abort();
	}, [history, connected]);

	return useMemo(
		() =>
			[LOCAL_NODE, ...splitNames(linked)].flatMap((node) => byNode[node] ?? []),
		[byNode, linked],
	);
}
