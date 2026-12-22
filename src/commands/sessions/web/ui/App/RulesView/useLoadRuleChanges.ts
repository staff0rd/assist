import {
	type Dispatch,
	type RefObject,
	type SetStateAction,
	useEffect,
} from "react";
import type { PendingRuleChange } from "../../../../../rules/types";
import { startRuleChangesPolling } from "./startRuleChangesPolling";

function sameChanges(a: PendingRuleChange[], b: PendingRuleChange[]): boolean {
	return a.length === b.length && a.every(({ id }, i) => id === b[i].id);
}

export function useLoadRuleChanges(
	cwd: string,
	node: string | undefined,
	revision: RefObject<number>,
	setChanges: Dispatch<SetStateAction<PendingRuleChange[]>>,
): void {
	useEffect(() => {
		setChanges([]);
		if (!cwd) return;
		return startRuleChangesPolling(
			cwd,
			node,
			() => revision.current,
			(loaded) =>
				setChanges((current) =>
					sameChanges(current, loaded) ? current : loaded,
				),
		);
	}, [cwd, node, revision, setChanges]);
}
