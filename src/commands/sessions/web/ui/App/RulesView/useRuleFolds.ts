import { useState } from "react";
import type { RuleScope } from "../../../../../rules/types";
import { hasOpenRule } from "./hasOpenRule";
import { ruleFoldId } from "./ruleFoldId";

const NONE: ReadonlySet<string> = new Set();

export type RuleFolds = ReturnType<typeof useRuleFolds>;

/** Folds belong to a view (repo and filter), so a new filter starts with every match open. */
export function useRuleFolds(cwd: string, filter: string, shown: RuleScope[]) {
	const [closedByView, setClosedByView] = useState<
		Record<string, ReadonlySet<string>>
	>({});
	const view = JSON.stringify([cwd, filter.trim()]);
	const closed = closedByView[view] ?? NONE;
	const setClosed = (next: ReadonlySet<string>) =>
		setClosedByView((views) => ({ ...views, [view]: next }));
	const anyOpen = hasOpenRule(shown, closed);

	return {
		anyOpen,
		isOpen: (id: string) => !closed.has(id),
		toggle: (id: string) => {
			const next = new Set(closed);
			if (!next.delete(id)) next.add(id);
			setClosed(next);
		},
		toggleAll: () =>
			setClosed(
				anyOpen
					? new Set(
							shown.flatMap(({ id, rules }) => [
								id,
								...rules.map((rule) => ruleFoldId(id, rule)),
							]),
						)
					: NONE,
			),
	};
}
