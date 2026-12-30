import { createContext, useContext } from "react";

export type RepoSelection = {
	repos: string[];
	selectedCwd: string;
	selectedNode?: string;
	worktreeCwd: string;
	worktreeNode?: string;
	setSelectedCwd: (cwd: string, node?: string, origin?: string) => void;
	cloneOn: (cwd: string, node: string | undefined) => string | undefined;
	originOf: (cwd: string) => string | undefined;
	pinOf: (cwd: string) => string | undefined;
	/** True until session history arrives: an unknown repo may still turn up. */
	reposLoading?: boolean;
};

export const RepoSelectionContext = createContext<RepoSelection>({
	repos: [],
	selectedCwd: "",
	worktreeCwd: "",
	setSelectedCwd: () => {},
	cloneOn: (cwd) => cwd,
	originOf: () => undefined,
	pinOf: () => undefined,
});

export function useRepoSelectionContext(): RepoSelection {
	return useContext(RepoSelectionContext);
}
