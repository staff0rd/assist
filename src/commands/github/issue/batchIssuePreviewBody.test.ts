import { describe, expect, it } from "vitest";
import { batchIssuePreviewBody } from "./batchIssuePreviewBody";
import type { CreateIssueMetadata } from "./resolveCreateIssueMetadata";
import type { ResolvedBatchIssue } from "./resolveCreateIssueBatch";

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
	return issue(
		title,
		{
			issueType: SUBTASK,
			parent: parent(parentNumber),
			project: PROJECT,
			...extra,
		},
		body,
	);
}

describe("batchIssuePreviewBody", () => {
	it("lists a sub-task batch's shared metadata once and one line per issue", () => {
		const body = batchIssuePreviewBody([
			subtask("Implement", 830, { assignees: ["aorumbayev"] }),
			subtask("Test AC", 830),
			subtask("Deploy to UAT", 1355),
		]);

		expect(body).toBe(
			[
				"**Repository:** acme/widgets · **Type:** Subtask · **Project:** 8 (Member Experience)",
				"",
				"1. Implement · parent [acme/widgets#830](https://github.com/acme/widgets/issues/830) · assigned aorumbayev",
				"2. Test AC · parent [acme/widgets#830](https://github.com/acme/widgets/issues/830)",
				"3. Deploy to UAT · parent [acme/widgets#1355](https://github.com/acme/widgets/issues/1355)",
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

	it("shows every metadata value on a single issue's line", () => {
		const body = batchIssuePreviewBody([
			subtask("Implement", 830, { assignees: ["octocat"] }, "Do the thing"),
		]);

		expect(body).toBe(
			[
				"1. Implement · in acme/widgets · type Subtask · parent [acme/widgets#830](https://github.com/acme/widgets/issues/830) · project 8 (Member Experience) · assigned octocat",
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
});
