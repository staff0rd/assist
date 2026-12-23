import { attemptEditIssueChange } from "./attemptEditIssueChange";
import type { BlockedByChange, BlockedByLink } from "./BlockedByLink";
import { fetchBlockedByIds } from "./fetchBlockedByIds";
import { resolveBlockedByLink } from "./resolveBlockedByLink";
import type { IssueRepoTarget } from "./resolveIssueRepoTarget";

type BlockedByReferences = { add: string[]; remove: string[] };

function resolveUniqueLinks(
	target: IssueRepoTarget,
	references: string[],
): BlockedByLink[] {
	const links = references.map((reference) =>
		resolveBlockedByLink(target, reference),
	);
	return [...new Map(links.map((link) => [link.id, link])).values()];
}

function refuseAny(problem: string, links: BlockedByLink[]): void {
	if (links.length === 0) return;
	throw new Error(`${problem} ${links.map(({ label }) => label).join(", ")}`);
}

function resolveChanges(
	target: IssueRepoTarget,
	child: string,
	childId: string,
	references: BlockedByReferences,
): BlockedByChange[] {
	const added = resolveUniqueLinks(target, references.add);
	const removed = resolveUniqueLinks(target, references.remove);
	if (added.some(({ id }) => id === childId))
		throw new Error(`${child} cannot block itself`);
	const removedIds = new Set(removed.map(({ id }) => id));
	refuseAny(
		"the same link cannot be both added and removed:",
		added.filter(({ id }) => removedIds.has(id)),
	);

	const currentIds = new Set(fetchBlockedByIds(childId));
	refuseAny(
		`${child} is already blocked by`,
		added.filter(({ id }) => currentIds.has(id)),
	);
	refuseAny(
		`${child} is not blocked by`,
		removed.filter(({ id }) => !currentIds.has(id)),
	);
	return [
		...added.map((link) => ({ ...link, action: "add" as const })),
		...removed.map((link) => ({ ...link, action: "remove" as const })),
	];
}

export function resolveBlockedByChanges(
	target: IssueRepoTarget,
	child: string,
	childId: string,
	references: BlockedByReferences,
): BlockedByChange[] {
	return attemptEditIssueChange(`the Blocked by links of ${child}`, () =>
		resolveChanges(target, child, childId, references),
	);
}
