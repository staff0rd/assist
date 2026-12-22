import { isDeepStrictEqual } from "node:util";
import type { SharedRule } from "../../../shared/types";
import { sameTitle } from "./sameTitle";
import type { SharedRuleChange } from "./SharedRuleChange";

export function replaceSharedRule(
	rules: SharedRule[],
	{ before, after }: SharedRuleChange,
): SharedRule[] {
	const index = before
		? rules.findIndex((rule) => isDeepStrictEqual(rule, before))
		: rules.length;
	if (index === -1)
		throw new Error(
			`Shared rule "${before?.title}" has changed since it was read, so nothing was written. Read it again with 'assist rules shared list --full' and re-run`,
		);
	const others = rules.filter((_, i) => i !== index);
	if (after && others.some((rule) => sameTitle(rule.title, after.title)))
		throw new Error(
			`A shared rule titled "${after.title}" already exists; change it with 'assist rules shared edit' or pick another title`,
		);
	return [
		...rules.slice(0, index),
		...(after ? [after] : []),
		...rules.slice(index + 1),
	];
}
