import { expandTilde } from "../../shared/expandTilde";
import { loadConfig } from "../../shared/loadConfig";
import { countOpenItemsByOrigin } from "./countOpenItemsByOrigin";
import { cwdsByOrigin } from "./cwdsByOrigin";
import { originDisplayLabels } from "./originDisplayLabels";
import { resolveRepoLocationAsync } from "./resolveRepoLocation";
import { getReady } from "./shared";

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
	const [openCounts, cwdByOrigin] = await Promise.all([
		countOpenItemsByOrigin(orm),
		cwdsByOrigin(knownCwds),
	]);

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
