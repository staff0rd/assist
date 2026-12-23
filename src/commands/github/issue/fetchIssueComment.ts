import { execFileSync } from "node:child_process";

type IssueComment = {
	htmlUrl: string;
	issueNumber: number;
	body: string;
};

export function fetchIssueComment(
	owner: string,
	repo: string,
	commentId: number,
): IssueComment | undefined {
	let raw: string;
	try {
		raw = execFileSync(
			"gh",
			["api", `repos/${owner}/${repo}/issues/comments/${commentId}`],
			{ encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
		);
	} catch {
		return undefined;
	}
	try {
		const { html_url, issue_url, body } = JSON.parse(raw) as {
			html_url?: unknown;
			issue_url?: unknown;
			body?: unknown;
		};
		const issueNumber = Number(
			typeof issue_url === "string"
				? /\/issues\/(\d+)$/.exec(issue_url)?.[1]
				: NaN,
		);
		if (
			typeof html_url !== "string" ||
			typeof body !== "string" ||
			!Number.isInteger(issueNumber)
		)
			return undefined;
		return { htmlUrl: html_url, issueNumber, body };
	} catch {
		return undefined;
	}
}
