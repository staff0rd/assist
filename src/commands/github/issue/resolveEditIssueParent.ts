import { attemptEditIssueChange } from "./attemptEditIssueChange";
import {
	type CreateIssueParent,
	resolveCreateIssueParent,
} from "./resolveCreateIssueParent";
import type { IssueRepoTarget } from "./resolveIssueRepoTarget";

export type EditIssueParent = CreateIssueParent & { label: string };

export function resolveEditIssueParent(
	target: IssueRepoTarget,
	child: string,
	reference: string,
): EditIssueParent {
	const parent = attemptEditIssueChange(`the parent of ${child}`, () =>
		resolveCreateIssueParent(target, reference),
	);
	return {
		...parent,
		label: `${parent.owner}/${parent.repo}#${parent.number}`,
	};
}
