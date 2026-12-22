import type { SharedRule } from "../../../shared/types";
import { sameTitle } from "./sameTitle";

export function findSharedRule(rules: SharedRule[], title: string): SharedRule {
	const rule = rules.find((entry) => sameTitle(entry.title, title));
	if (rule) return rule;
	const titles = rules.map((entry) => `\n  ${entry.title}`).join("");
	throw new Error(
		`No shared rule is titled "${title}".${titles ? ` Shared rules:${titles}` : " There are no shared rules."}`,
	);
}
