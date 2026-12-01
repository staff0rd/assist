import { isWebPreviewSession } from "./isWebPreviewSession";
import { resolveOrgIssueTypes } from "./fixStructure/resolveOrgIssueTypes";
import type { IssueType } from "./fixStructure/types";
import type { CreateIssueMetadataOptions } from "./hasCreateIssueMetadataOptions";
import {
	type CreateIssueMetadata,
	resolveCreateIssueMetadata,
} from "./resolveCreateIssueMetadata";
import {
	type IssueRepoTarget,
	resolveIssueRepoTarget,
} from "./resolveIssueRepoTarget";

export type CreateIssuePreflight = {
	target: IssueRepoTarget;
	resolved: CreateIssueMetadata | undefined;
	issueTypes: IssueType[];
};

function ownerIssueTypes(
	owner: string,
	type: string | undefined,
): IssueType[] {
	if (!isWebPreviewSession()) return [];
	try {
		return resolveOrgIssueTypes(owner);
	} catch (error) {
		if (type) throw error;
		return [];
	}
}

export function preflightCreateIssue(
	options: CreateIssueMetadataOptions,
): CreateIssuePreflight {
	try {
		const target = resolveIssueRepoTarget(options.repo);
		const issueTypes = ownerIssueTypes(target.owner, options.type);
		const resolved = resolveCreateIssueMetadata(
			options,
			issueTypes.length ? issueTypes : undefined,
		);
		return { target, resolved, issueTypes };
	} catch (error) {
		console.error(error instanceof Error ? error.message : String(error));
		process.exit(1);
	}
}
