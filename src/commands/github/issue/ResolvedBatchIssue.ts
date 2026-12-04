import type { BatchIssue } from "./createIssueBatchSchema";
import type { CreateIssueMetadata } from "./resolveCreateIssueMetadata";

export type ResolvedBatchIssue = BatchIssue & {
	resolved: CreateIssueMetadata | undefined;
	parentTitle?: string;
};
