import { describe, expect, it, vi } from "vitest";
import { queryLinkStates } from "./queryLinkStates";
import type { LinkStatusResponse } from "./runLinkStatusQuery";

const refs = [1, 2].map((number) => ({ owner: "org", repo: "repo", number }));
const open = { issueOrPullRequest: { __typename: "Issue", state: "OPEN" } };
const onBoard = {
	issueOrPullRequest: {
		...open.issueOrPullRequest,
		projectItems: {
			nodes: [
				{
					project: { title: "Product board" },
					fieldValueByName: {
						name: "Todo",
						color: "GREEN" as const,
						updatedAt: "2026-12-21T07:11:20Z",
					},
				},
			],
		},
	},
};
const board = { name: "Todo", color: "GREEN", project: "Product board" };

function stubRun(...responses: LinkStatusResponse[]) {
	const run = vi.fn();
	for (const response of responses) run.mockResolvedValueOnce(response);
	return run;
}

describe("queryLinkStates", () => {
	it("reads states and boards in one call", async () => {
		const run = stubRun({
			data: { i0: onBoard, i1: null },
			errors: [{ type: "NOT_FOUND", path: ["i1"] }],
		});
		expect(await queryLinkStates(refs, run)).toEqual([
			{ state: "issue-open", board },
			null,
		]);
		expect(run).toHaveBeenCalledTimes(1);
	});

	it("falls back to states alone when the login cannot read projects", async () => {
		const run = stubRun(
			{ errors: [{ type: "INSUFFICIENT_SCOPES" }] },
			{ data: { i0: open, i1: open } },
		);
		expect(await queryLinkStates(refs, run)).toEqual([
			{ state: "issue-open" },
			{ state: "issue-open" },
		]);
		expect(run.mock.calls[1][0].query).not.toContain("projectItems");
	});

	it("keeps readable boards when one issue's projects are refused", async () => {
		const run = stubRun(
			{
				data: { i0: onBoard, i1: { issueOrPullRequest: null } },
				errors: [
					{
						type: "FORBIDDEN",
						path: ["i1", "issueOrPullRequest", "projectItems"],
					},
				],
			},
			{ data: { i0: open, i1: open } },
		);
		expect(await queryLinkStates(refs, run)).toEqual([
			{ state: "issue-open", board },
			{ state: "issue-open" },
		]);
	});

	it("rejects without retrying when the query fails for another reason", async () => {
		const run = stubRun({ errors: [{ type: "RATE_LIMITED" }] });
		await expect(queryLinkStates(refs, run)).rejects.toThrow("no data");
		expect(run).toHaveBeenCalledTimes(1);
	});
});
