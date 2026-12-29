import { useState } from "react";
import type { PreviewStartTarget } from "../../../../../../../../../shared/PreviewDecision";
import { useNodeSelectionContext } from "../../../../../../../useNodeSelectionContext";
import { useRepoSelectionContext } from "../../../../../../../useRepoSelectionContext";
import { repoWithOrigin } from "./repoWithOrigin";

export type StartNodeOption = {
	name: string;
	cwd?: string | undefined;
	/** Why the node can't be picked. */
	unavailable?: "no clone" | "offline" | undefined;
};

export function useStartNodeChoice(
	cwd: string | undefined,
	startOrigin?: string,
) {
	const { nodes, names, visible } = useNodeSelectionContext();
	const repoSelection = useRepoSelectionContext();
	const { selectedCwd, selectedNode, cloneOn, originOf } = repoSelection;
	const [picked, setPicked] = useState<string>();
	const sessionRepoCwd = cwd && originOf(cwd) ? cwd : selectedCwd;
	const repoCwd = startOrigin
		? repoWithOrigin(repoSelection, startOrigin)
		: sessionRepoCwd;
	const options: StartNodeOption[] = names.map((name) => {
		const clone = repoCwd ? cloneOn(repoCwd, name) : undefined;
		return clone ? { name, cwd: clone } : { name, unavailable: "no clone" };
	});
	const cloned = (name: string | undefined) =>
		options.find((option) => option.name === name && option.cwd);
	const choice =
		cloned(picked) ??
		cloned(selectedNode ?? nodes?.local) ??
		options.find((option) => option.cwd);
	const target: PreviewStartTarget | undefined =
		visible && choice?.cwd ? { node: choice.name, cwd: choice.cwd } : undefined;
	return { nodes, visible, options, target, pick: setPicked };
}
