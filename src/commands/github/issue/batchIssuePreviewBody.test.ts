import { describe, expect, it } from "vitest";
import { batchIssuePreviewBody } from "./batchIssuePreviewBody";
import type { CreateIssueMetadata } from "./resolveCreateIssueMetadata";
import type { ResolvedBatchIssue } from "./ResolvedBatchIssue";

const TARGET = { owner: "acme", repo: "widgets" };
const SUBTASK = { id: "IT_sub", name: "Subtask" };
const PROJECT = { id: "P_8", number: 8, title: "Member Experience" };

function parent(number: number) {
	return { ...TARGET, number, id: `I_${number}` };
}

function issue(
	title: string,
	resolved: Partial<CreateIssueMetadata> | undefined,
	body = "",
): ResolvedBatchIssue {
	return {
		title,
		body,
		parent: undefined,
		blockedBy: [],
		project: undefined,
		labels: [],
		assignees: [],
		resolved: resolved && { target: TARGET, ...resolved },
	};
}

function subtask(
	title: string,
	parentNumber: number,
	extra: Partial<CreateIssueMetadata> = {},
	body = "",
): ResolvedBatchIssue {
	return {
		...issue(
			title,
			{
				issueType: SUBTASK,
				parent: parent(parentNumber),
				project: PROJECT,
				...extra,
			},
			body,
		),
		parentTitle: `Story ${parentNumber}`,
	};
}

describe("batchIssuePreviewBody", () => {
	it("groups a sub-task batch under linked parent headings below its shared metadata", () => {
		const body = batchIssuePreviewBody([
			subtask("Implement", 830, { assignees: ["aorumbayev"] }),
			subtask("Test AC", 830),
			subtask("Deploy to UAT", 1355),
		]);

		expect(body).toBe(
			[
				"**Repository:** acme/widgets · **Type:** Subtask · **Project:** 8 (Member Experience)",
				"",
				"## [#830 Story 830](https://github.com/acme/widgets/issues/830)",
				"",
				"1. Implement · assigned aorumbayev",
				"2. Test AC",
				"",
				"## [#1355 Story 1355](https://github.com/acme/widgets/issues/1355)",
				"",
				"3. Deploy to UAT",
			].join("\n"),
		);
		expect(body).not.toContain("_No body_");
	});

	it("shows only differing metadata and non-empty bodies in a mixed batch", () => {
		const body = batchIssuePreviewBody([
			issue("Implement", { issueType: SUBTASK, assignees: ["octocat"] }),
			issue(
				"Test AC",
				{ labels: ["qa", "uat"] },
				"Run every criterion\n\nThen sign off",
			),
			{ ...issue("Deploy to UAT", undefined, "   "), repo: "acme/widgets" },
		]);

		expect(body).toBe(
			[
				"**Repository:** acme/widgets",
				"",
				"1. Implement · type Subtask · assigned octocat",
				"",
				"2. Test AC · labelled qa, uat",
				"",
				"   Run every criterion",
				"",
				"   Then sign off",
				"",
				"3. Deploy to UAT",
			].join("\n"),
		);
	});

	it("shows every metadata value on a single issue's line under its parent", () => {
		const body = batchIssuePreviewBody([
			subtask("Implement", 830, { assignees: ["octocat"] }, "Do the thing"),
		]);

		expect(body).toBe(
			[
				"## [#830 Story 830](https://github.com/acme/widgets/issues/830)",
				"",
				"1. Implement · in acme/widgets · type Subtask · project 8 (Member Experience) · assigned octocat",
				"",
				"   Do the thing",
			].join("\n"),
		);
	});

	it("shows every issue's full metadata when nothing is shared", () => {
		const body = batchIssuePreviewBody([
			issue("Implement", { target: { owner: "acme", repo: "a" } }),
			issue("Test AC", { target: { owner: "acme", repo: "b" } }),
		]);

		expect(body).toBe(
			["1. Implement · in acme/a", "2. Test AC · in acme/b"].join("\n"),
		);
	});

	it("lists parentless issues under their own heading after the groups", () => {
		const body = batchIssuePreviewBody([
			subtask("Implement", 830),
			subtask("Test AC", 830),
			issue("Write release notes", { issueType: SUBTASK, project: PROJECT }),
		]);

		expect(body).toBe(
			[
				"**Repository:** acme/widgets · **Type:** Subtask · **Project:** 8 (Member Experience)",
				"",
				"## [#830 Story 830](https://github.com/acme/widgets/issues/830)",
				"",
				"1. Implement",
				"2. Test AC",
				"",
				"## No parent",
				"",
				"3. Write release notes",
			].join("\n"),
		);
	});

	it("names a parent in another repository in full", () => {
		const body = batchIssuePreviewBody([
			{
				...subtask("Implement", 0, {
					parent: { owner: "acme", repo: "core", number: 4, id: "I_4" },
				}),
				parentTitle: "Epic",
			},
		]);

		expect(body).toContain(
			"## [acme/core#4 Epic](https://github.com/acme/core/issues/4)",
		);
	});
});
