import type { Command } from "commander";
import { registerFixStructure } from "./github/issue/fixStructure/registerFixStructure";
import { registerCommentIssue } from "./github/issue/registerCommentIssue";
import { registerCreateIssue } from "./github/issue/registerCreateIssue";
import { registerEditIssue } from "./github/issue/registerEditIssue";
import { registerEditIssueComment } from "./github/issue/registerEditIssueComment";
import { registerLabelIssue } from "./github/issue/registerLabelIssue";
import { registerRefineIssue } from "./github/issue/registerRefineIssue";
import { registerRefineReply } from "./github/issue/registerRefineReply";
import { registerStartIssue } from "./github/issue/registerStartIssue";
import { registerUnassignIssue } from "./github/issue/registerUnassignIssue";

export function registerGithubIssue(githubCommand: Command): void {
	const issueCommand = githubCommand
		.command("issue")
		.description("GitHub issue utilities");

	registerCreateIssue(issueCommand);
	registerEditIssue(issueCommand);
	registerRefineIssue(issueCommand);
	registerRefineReply(issueCommand);
	registerCommentIssue(issueCommand);
	registerEditIssueComment(issueCommand);
	registerStartIssue(issueCommand);
	registerUnassignIssue(issueCommand);
	registerLabelIssue(issueCommand);
	registerFixStructure(issueCommand);
}
