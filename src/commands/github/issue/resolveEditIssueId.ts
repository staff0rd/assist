import { attemptEditIssueChange } from "./attemptEditIssueChange";
import { fetchIssueNodeId } from "./fetchIssueNodeId";
import type { FixStructureTarget } from "./fixStructure/resolveFixStructureTarget";

export function resolveEditIssueId(
	issue: FixStructureTarget,
	child: string,
	args: { parent?: string; type?: string },
): string {
	const change = args.parent
		? "the parent"
		: args.type
			? "the issue type"
			: "the Blocked by links";
	return attemptEditIssueChange(`${change} of ${child}`, () =>
		fetchIssueNodeId(issue),
	);
}
