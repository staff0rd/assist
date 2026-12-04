import { execFileSync } from "node:child_process";
import { applyResolvedIssueMetadata } from "./applyCreatedIssueMetadata";
import { ghIssueCreateArgs } from "./ghIssueCreateArgs";
import { parseCreatedIssueUrl } from "./parseCreatedIssueUrl";
import { reportBatchFailure } from "./reportBatchFailure";
import type { ResolvedBatchIssue } from "./resolveCreateIssueBatch";

function describeGhFailure(error: unknown): string {
	const { message, stderr } = error as { message?: string; stderr?: unknown };
	return (stderr ? String(stderr).trim() : "") || message || String(error);
}

function runGhCreate(issue: ResolvedBatchIssue): string {
	try {
		return execFileSync(
			"gh",
			ghIssueCreateArgs(issue.title, issue.body, issue.repo, issue.resolved),
			{ encoding: "utf8", stdio: ["inherit", "pipe", "pipe"] },
		);
	} catch (error) {
		throw new Error(`gh could not create it: ${describeGhFailure(error)}`);
	}
}

export function createBatchIssues(issues: ResolvedBatchIssue[]): void {
	const created: string[] = [];
	issues.forEach((issue, index) => {
		let url: string | undefined;
		try {
			const output = runGhCreate(issue);
			url = parseCreatedIssueUrl(output).url;
			console.log(url);
			if (issue.resolved) applyResolvedIssueMetadata(output, issue.resolved);
		} catch (error) {
			const reason = error instanceof Error ? error.message : String(error);
			reportBatchFailure(issues, created, { index, reason, url });
		}
		created.push(url as string);
	});
}
