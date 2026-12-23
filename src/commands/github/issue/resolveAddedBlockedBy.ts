import { attemptEditIssueChange } from "./attemptEditIssueChange";
import type { BlockedByLink } from "./BlockedByLink";
import { fetchBlockedByIds } from "./fetchBlockedByIds";
import { resolveBlockedByLink } from "./resolveBlockedByLink";
import type { IssueRepoTarget } from "./resolveIssueRepoTarget";

function resolveNewLinks(
	target: IssueRepoTarget,
	child: string,
	childId: string,
	references: string[],
): BlockedByLink[] {
	const added = new Map<string, BlockedByLink>();
	for (const reference of references) {
		const link = resolveBlockedByLink(target, reference);
		if (link.id === childId) throw new Error(`${child} cannot block itself`);
		added.set(link.id, link);
	}

	const links = [...added.values()];
	const currentIds = new Set(fetchBlockedByIds(childId));
	const existing = links.filter(({ id }) => currentIds.has(id));
	if (existing.length > 0) {
		throw new Error(
			`${child} is already blocked by ${existing.map(({ label }) => label).join(", ")}`,
		);
	}
	return links;
}

export function resolveAddedBlockedBy(
	target: IssueRepoTarget,
	child: string,
	childId: string,
	references: string[],
): BlockedByLink[] {
	return attemptEditIssueChange(`the Blocked by links of ${child}`, () =>
		resolveNewLinks(target, child, childId, references),
	);
}
