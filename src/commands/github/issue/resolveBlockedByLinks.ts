import type { BlockedByLink } from "./BlockedByLink";
import { resolveBlockedByLink } from "./resolveBlockedByLink";
import type { IssueRepoTarget } from "./resolveIssueRepoTarget";

export function resolveBlockedByLinks(
	target: IssueRepoTarget,
	references: string[],
): BlockedByLink[] {
	const links = references.map((reference) =>
		resolveBlockedByLink(target, reference),
	);
	return [...new Map(links.map((link) => [link.id, link])).values()];
}
