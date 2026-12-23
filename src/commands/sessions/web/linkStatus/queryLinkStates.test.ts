import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { projectAccess } from "./projectAccess";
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

const refused: LinkStatusResponse = {
	errors: [{ type: "INSUFFICIENT_SCOPES" }],
};
const statesOnly: LinkStatusResponse = { data: { i0: open, i1: open } };
const asksForProjects = (run: ReturnType<typeof stubRun>) =>
	run.mock.calls.map(([{ query }]) => query.includes("projectItems"));

beforeEach(() => projectAccess.clear());
afterEach(() => vi.useRealTimers());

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
		const run = stubRun(refused, statesOnly);
		expect(await queryLinkStates(refs, run)).toEqual([
			{ state: "issue-open" },
			{ state: "issue-open" },
		]);
		expect(asksForProjects(run)).toEqual([true, false]);
	});

	it("does not repeat the refused query for later batches", async () => {
		const run = stubRun(refused, statesOnly, statesOnly, statesOnly);
		await queryLinkStates(refs, run);
		await queryLinkStates(refs, run);
		expect(await queryLinkStates(refs, run)).toEqual([
			{ state: "issue-open" },
			{ state: "issue-open" },
		]);
		expect(asksForProjects(run)).toEqual([true, false, false, false]);
	});

	it("asks for projects again five minutes after a refusal", async () => {
		vi.useFakeTimers();
		const run = stubRun(refused, statesOnly, {
			data: { i0: onBoard, i1: open },
		});
		await queryLinkStates(refs, run);
		vi.advanceTimersByTime(5 * 60_000);
		expect(await queryLinkStates(refs, run)).toEqual([
			{ state: "issue-open", board },
			{ state: "issue-open" },
		]);
		expect(asksForProjects(run)).toEqual([true, false, true]);
	});

	it("reads states in one call when no issue has a board status", async () => {
		const offBoard = {
			issueOrPullRequest: {
				...open.issueOrPullRequest,
				projectItems: { nodes: [] },
			},
		};
		const run = stubRun({ data: { i0: offBoard, i1: offBoard } });
		expect(await queryLinkStates(refs, run)).toEqual([
			{ state: "issue-open" },
			{ state: "issue-open" },
		]);
		expect(run).toHaveBeenCalledTimes(1);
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
			statesOnly,
			{ data: { i0: onBoard, i1: open } },
		);
		const expected = [{ state: "issue-open", board }, { state: "issue-open" }];
		expect(await queryLinkStates(refs, run)).toEqual(expected);
		expect(await queryLinkStates(refs, run)).toEqual(expected);
		expect(asksForProjects(run)).toEqual([true, false, true]);
	});

	it("rejects without retrying when the query fails for another reason", async () => {
		const run = stubRun({ errors: [{ type: "RATE_LIMITED" }] });
		await expect(queryLinkStates(refs, run)).rejects.toThrow("no data");
		expect(run).toHaveBeenCalledTimes(1);
	});
});
