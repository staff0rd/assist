import type { CreateIssueMetadataOptions } from "./hasCreateIssueMetadataOptions";

export type CreateIssueOptions = CreateIssueMetadataOptions & {
	title?: string;
	body?: string;
	screenshot?: string[];
	json?: string;
};
