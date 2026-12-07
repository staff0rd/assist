import { useMachineNode } from "../../../../sessions/web/ui/useMachineNode";
import { useNodeClones } from "../../../../sessions/web/ui/useNodeClones";
import { useNodeSelectionContext } from "../../../../sessions/web/ui/useNodeSelectionContext";
import { usePinnedNode } from "../../../../sessions/web/ui/usePinnedNode";
import { useRepoSelectionContext } from "../../../../sessions/web/ui/useRepoSelectionContext";
import { useRepoCwd } from "../useRepoCwd";
import { clonePromptFor } from "./clonePromptFor";
import { itemRepoCwd } from "./itemRepoCwd";
import type { ClonePrompt } from "./launchClone";

type StartTarget =
	| { kind: "ready"; cwd?: string; node?: string }
	| { kind: "clone"; prompt: ClonePrompt }
	| { kind: "unavailable"; reason: string };

export function useStartTarget(origin?: string): StartTarget {
	const { repos, originOf } = useRepoSelectionContext();
	const { nodes } = useNodeSelectionContext();
	const cwd = itemRepoCwd(origin, useRepoCwd(), repos, originOf);
	const pin = usePinnedNode(cwd);
	const machine = useMachineNode();
	const pinned = pin?.node === nodes?.local ? undefined : pin?.node;
	const node = pin ? pinned : machine;
	const clone = useNodeClones(cwd ?? "", [node], origin)(node);
	if (pin?.error) return { kind: "unavailable", reason: pin.error };
	if (!cwd && !origin) return { kind: "ready", node };
	if (clone.kind === "cloned") return { kind: "ready", cwd: clone.cwd, node };
	if (clone.kind === "clonable")
		return { kind: "clone", prompt: clonePromptFor(clone, node) };
	return {
		kind: "unavailable",
		reason: `Not cloned on ${node ?? "this machine"}`,
	};
}
