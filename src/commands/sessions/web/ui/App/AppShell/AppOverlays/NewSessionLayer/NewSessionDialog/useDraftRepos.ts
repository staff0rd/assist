import { clonePromptFor } from "../../../../../../../../backlog/web/ui/components/clonePromptFor";
import type { ClonePrompt } from "../../../../../../../../backlog/web/ui/components/launchClone";
import type { PinnedNode } from "../../../../../pinnedNodeState";
import { useNodeSelectionContext } from "../../../../../useNodeSelectionContext";
import { type NodeClone, useNodeClones } from "../../../../../useNodeClones";

export type DraftTarget =
	| { kind: "launch"; cwd: string }
	| { kind: "clone"; prompt: ClonePrompt }
	| { kind: "blocked"; reason: "pin" | "looking" | "missing" };

function toTarget(
	cwd: string,
	node: string | undefined,
	clone: NodeClone,
): DraftTarget {
	if (!cwd) return { kind: "launch", cwd };
	if (clone.kind === "cloned") return { kind: "launch", cwd: clone.cwd };
	if (clone.kind === "clonable")
		return { kind: "clone", prompt: clonePromptFor(clone, node) };
	return {
		kind: "blocked",
		reason: clone.kind === "looking" ? "looking" : "missing",
	};
}

export function useDraftRepos(
	node: string | undefined,
	cwd: string,
	pin?: PinnedNode,
) {
	const { names, visible } = useNodeSelectionContext();
	const clones = useNodeClones(cwd, visible ? names : [undefined]);
	return {
		cloneState: clones,
		target: pin?.error
			? ({ kind: "blocked", reason: "pin" } as const)
			: toTarget(cwd, node, clones(node)),
	};
}
