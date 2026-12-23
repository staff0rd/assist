import type { BlockedByLink } from "./BlockedByLink";
import type { CreateIssueMetadataOptions } from "./hasCreateIssueMetadataOptions";
import { resolveBlockedByLinks } from "./resolveBlockedByLinks";
import {
	type CreateIssueParent,
	resolveCreateIssueParent,
} from "./resolveCreateIssueParent";
import type { IssueRepoTarget } from "./resolveIssueRepoTarget";

export type CreateIssueLinks = {
	parent?: CreateIssueParent;
	blockedBy?: BlockedByLink[];
};

export function resolveCreateIssueLinks(
	target: IssueRepoTarget,
	{ parent, blockedBy }: CreateIssueMetadataOptions,
): CreateIssueLinks {
	return {
		parent: parent ? resolveCreateIssueParent(target, parent) : undefined,
		blockedBy: blockedBy?.length
			? resolveBlockedByLinks(target, blockedBy)
			: undefined,
	};
}
