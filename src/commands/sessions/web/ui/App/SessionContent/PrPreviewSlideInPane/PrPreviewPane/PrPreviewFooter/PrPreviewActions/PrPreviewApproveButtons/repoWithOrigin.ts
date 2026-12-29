import type { RepoSelection } from "../../../../../../../useRepoSelectionContext";

export function repoWithOrigin(
	{ repos, originOf }: Pick<RepoSelection, "repos" | "originOf">,
	origin: string,
): string | undefined {
	return repos.find(
		(repo) => originOf(repo)?.toLowerCase() === origin.toLowerCase(),
	);
}
