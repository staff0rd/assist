import { useMemo } from "react";
import type { CloneBaseRepo } from "../../../../../shared/CloneBaseRepo";
import type { HistoricalSession, SessionInfo } from "../../../types";
import type { RepoSelection } from "../../../useRepoSelectionContext";
import type { NodeSelection } from "../../../useNodeSelection";
import { deriveWorktree } from "./useRepoSelection/deriveWorktree";
import { mergeRepos } from "../../../mergeRepos";
import { nodeKey } from "../../../nodeKey";
import { listedRepos } from "./useRepoSelection/listedRepos";
import { useRepoLookups } from "./useRepoSelection/useRepoLookups";
import { useRetargetOnMachineChange } from "./useRepoSelection/useRetargetOnMachineChange";
import { useStableSelection } from "./useRepoSelection/useStableSelection";
import { useSessionPins } from "./useRepoSelection/useSessionPins";
import { useSelectedRepo } from "./useRepoSelection/useSelectedRepo";
import { useSyncRepoToActiveCard } from "./useRepoSelection/useSyncRepoToActiveCard";

export function useRepoSelection(
	currentCwd: string,
	history: HistoricalSession[],
	activeId: string | null,
	sessions: SessionInfo[],
	nodeSelection: NodeSelection,
	cloneBaseRepos: CloneBaseRepo[],
	reposLoading = false,
): RepoSelection {
	const localNode = nodeSelection.nodes?.local;
	const machine = nodeKey(nodeSelection.selected, localNode);
	const merged = useMemo(
		() => mergeRepos(currentCwd, history, cloneBaseRepos),
		[currentCwd, history, cloneBaseRepos],
	);
	const { selectedCwd, selectedNode, selectedPick, setSelectedCwd } =
		useSelectedRepo(currentCwd, merged, machine, localNode);
	useSyncRepoToActiveCard(activeId, sessions, history, setSelectedCwd);
	useRetargetOnMachineChange(machine, merged, selectedCwd, setSelectedCwd);
	const { cloneOn, originOf } = useRepoLookups(merged, localNode, selectedPick);
	const pinOf = useSessionPins(merged);

	const repos = useMemo(() => listedRepos(merged, machine), [merged, machine]);
	const { cwd: worktreeCwd, node: worktreeNode } = deriveWorktree(
		activeId,
		sessions,
		history,
		{ cwd: selectedCwd, node: selectedNode },
	);

	return useStableSelection({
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
	});
}
