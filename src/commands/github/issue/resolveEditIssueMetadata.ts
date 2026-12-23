import type { BlockedByChange } from "./BlockedByLink";
import type { IssueType } from "./fixStructure/types";
import { resolveBlockedByChanges } from "./resolveBlockedByChanges";
import { resolveEditIssueId } from "./resolveEditIssueId";
import {
	type EditIssueParent,
	resolveEditIssueParent,
} from "./resolveEditIssueParent";
import { resolveEditIssueType } from "./resolveEditIssueType";
import { resolveIssueRepoTarget } from "./resolveIssueRepoTarget";

export type EditIssueMetadata = {
	child: string;
	childId: string;
	issueType?: IssueType;
	parent?: EditIssueParent;
	blockedBy?: BlockedByChange[];
};

type EditIssueMetadataArgs = {
	parent?: string;
	type?: string;
	blockedBy?: string[];
	removeBlockedBy?: string[];
};

export function resolveEditIssueMetadata(
	number: number,
	repo: string | undefined,
	args: EditIssueMetadataArgs,
): EditIssueMetadata | undefined {
	const {
		parent,
		type,
		blockedBy: add = [],
		removeBlockedBy: remove = [],
	} = args;
	const linksGiven = add.length + remove.length > 0;
	if (!parent && !type && !linksGiven) return undefined;
	const target = resolveIssueRepoTarget(repo);
	const child = `${target.owner}/${target.repo}#${number}`;

	const issueType = type
		? resolveEditIssueType(target.owner, child, type)
		: undefined;
	const childId = resolveEditIssueId({ ...target, number }, child, args);
	return {
		child,
		childId,
		issueType,
		parent: parent ? resolveEditIssueParent(target, child, parent) : undefined,
		blockedBy: linksGiven
			? resolveBlockedByChanges(target, child, childId, { add, remove })
			: undefined,
	};
}
