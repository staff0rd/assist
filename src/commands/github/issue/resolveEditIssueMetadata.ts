import type { BlockedByLink } from "./BlockedByLink";
import type { IssueType } from "./fixStructure/types";
import { resolveAddedBlockedBy } from "./resolveAddedBlockedBy";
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
	blockedBy?: BlockedByLink[];
};

type EditIssueMetadataArgs = {
	parent?: string;
	type?: string;
	blockedBy?: string[];
};

export function resolveEditIssueMetadata(
	number: number,
	repo: string | undefined,
	args: EditIssueMetadataArgs,
): EditIssueMetadata | undefined {
	const { parent, type, blockedBy = [] } = args;
	if (!parent && !type && blockedBy.length === 0) return undefined;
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
		blockedBy: blockedBy.length
			? resolveAddedBlockedBy(target, child, childId, blockedBy)
			: undefined,
	};
}
