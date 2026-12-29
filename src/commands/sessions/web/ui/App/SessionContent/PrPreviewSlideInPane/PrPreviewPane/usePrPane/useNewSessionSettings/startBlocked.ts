import type { NewSessionNode } from "./useNewSessionNode";

export function startBlocked(node: NewSessionNode | undefined): boolean {
	if (!node) return false;
	const { pin, branchCheck } = node;
	return !!pin?.error || (!!branchCheck && branchCheck.kind !== "resolved");
}
