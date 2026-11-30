import {
	type FetchedIssue,
	type IssueMetadataField,
	readIssue,
} from "./readIssue";

export function fetchIssue(
	number: number,
	repo: string | undefined,
	metadataFields: IssueMetadataField[] = [],
): FetchedIssue {
	try {
		return readIssue(number, repo, metadataFields);
	} catch (error) {
		console.error((error as Error).message);
		process.exit(1);
	}
}
