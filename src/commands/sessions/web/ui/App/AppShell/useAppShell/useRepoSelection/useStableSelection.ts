import { useMemo } from "react";
import type { RepoSelection } from "../../../../useRepoSelectionContext";

// Stable identity so RepoSelectionContext consumers only re-render when
// the selection actually changes, not on every socket state update
export function useStableSelection({
	repos,
	selectedCwd,
	selectedNode,
	worktreeCwd,
	worktreeNode,
	setSelectedCwd,
	cloneOn,
	originOf,
	pinOf,
	reposLoading,
}: RepoSelection): RepoSelection {
	return useMemo(
		() => ({
			repos,
			selectedCwd,
			selectedNode,
			worktreeCwd,
			worktreeNode,
			setSelectedCwd,
			cloneOn,
			originOf,
			pinOf,
			reposLoading,
		}),
		[
			repos,
			selectedCwd,
			selectedNode,
			worktreeCwd,
			worktreeNode,
			setSelectedCwd,
			cloneOn,
			originOf,
			pinOf,
			reposLoading,
		],
	);
}
