import type { BatchParentGroup } from "./groupBatchByParent";

const PARENTLESS_HEADING = "## No parent";

export function batchParentHeading({
	parent,
	issues,
}: BatchParentGroup): string {
	if (!parent) return PARENTLESS_HEADING;
	const first = issues[0]?.issue;
	const target = first?.resolved?.target;
	const sameRepo =
		target?.owner === parent.owner && target?.repo === parent.repo;
	const reference = sameRepo
		? `#${parent.number}`
		: `${parent.owner}/${parent.repo}#${parent.number}`;
	const label = [reference, first?.parentTitle].filter(Boolean).join(" ");
	const url = `https://github.com/${parent.owner}/${parent.repo}/issues/${parent.number}`;
	return `## [${label}](${url})`;
}
