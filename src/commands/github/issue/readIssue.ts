import { execFileSync } from "node:child_process";

export type FetchedIssue = {
	title: string;
	body: string;
	updatedAt: string;
	url: string;
	parent?: { number: number; url: string } | null;
	issueType?: { name: string } | null;
};

export type IssueMetadataField = "parent" | "issueType";

export function readIssue(
	number: number,
	repo: string | undefined,
	metadataFields: IssueMetadataField[] = [],
): FetchedIssue {
	const args = [
		"issue",
		"view",
		String(number),
		"--json",
		["title", "body", "updatedAt", "url", ...metadataFields].join(","),
	];
	if (repo) args.push("--repo", repo);

	let raw: string;
	try {
		raw = execFileSync("gh", args, { encoding: "utf8" });
	} catch {
		throw new Error(`Could not fetch issue #${number} with gh issue view`);
	}

	try {
		return JSON.parse(raw) as FetchedIssue;
	} catch {
		throw new Error(`Could not parse the gh issue view output for #${number}`);
	}
}
