import { expandTilde } from "../../shared/expandTilde";
import { loadConfig } from "../../shared/loadConfig";
import { cwdsByOrigin } from "./cwdsByOrigin";
import { loadItemSummaries } from "./loadItemSummaries";
import { originDisplayLabels } from "./originDisplayLabels";
import { resolveRepoLocationAsync } from "./resolveRepoLocation";
import { getReady } from "./shared";

const completedStatuses = new Set(["done", "wontdo"]);

type RepoSummary = {
	origin: string;
	displayName: string;
	openCount: number;
	isCurrent: boolean;
	cwd?: string;
	cloneTarget?: string;
};

export async function loadRepoSummaries(
	currentOrigin: string,
	knownCwds: string[] = [],
	dir?: string,
): Promise<RepoSummary[]> {
	const { orm } = await getReady(dir);
	const summaries = await loadItemSummaries(orm, undefined);

	const openCounts = new Map<string, number>();
	for (const item of summaries) {
		if (!item.origin || completedStatuses.has(item.status)) continue;
		openCounts.set(item.origin, (openCounts.get(item.origin) ?? 0) + 1);
	}

	const cwdByOrigin = await cwdsByOrigin(knownCwds);

	const labels = originDisplayLabels([...openCounts.keys()]);
	const baseDir = expandTilde(loadConfig().clone.baseDir);

	const repos = await Promise.all(
		[...openCounts.entries()].map(async ([origin, openCount]) => {
			const { cwd, cloneTarget } = await resolveRepoLocationAsync(
				origin,
				cwdByOrigin.get(origin),
				baseDir,
			);
			return {
				origin,
				displayName: labels.get(origin) ?? origin,
				openCount,
				isCurrent: origin === currentOrigin,
				cwd,
				cloneTarget,
			};
		}),
	);
	return repos.sort((a, b) => a.displayName.localeCompare(b.displayName));
}
