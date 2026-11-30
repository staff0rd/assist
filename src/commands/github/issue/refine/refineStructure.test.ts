import { beforeEach, describe, expect, it, vi } from "vitest";

const mockExec = vi.fn();
const mockGraphql = vi.fn();

vi.mock("node:child_process", () => ({
	execFileSync: (...args: unknown[]) => mockExec(...args),
}));
vi.mock("../../../../shared/runGhGraphqlJson", () => ({
	runGhGraphqlJson: (...args: unknown[]) => mockGraphql(...args),
}));

import { closeRefinedStory } from "./closeRefinedStory";
import { createRefinedStory } from "./createRefinedStory";
import { saveEpicOrder } from "./saveEpicOrder";

const epic = { repo: "acme/widgets", number: 12 };

function nodeIds() {
	mockGraphql.mockImplementation((query: string, vars: { number?: number }) => {
		if (query.includes("issue(number: $number) { id }"))
			return JSON.stringify({
				data: { repository: { issue: { id: `I_${vars.number}` } } },
			});
		return "{}";
	});
}

beforeEach(() => {
	vi.clearAllMocks();
	nodeIds();
});

describe("createRefinedStory", () => {
	const story = {
		repo: "acme/widgets",
		title: "Export a report",
		narrative: { asA: "manager", iWant: "an export", soThat: "I can share it" },
		criteria: ["A CSV downloads", "It has a header row"],
	};
	const body =
		"As a manager, I want an export, so that I can share it.\n\n## Acceptance criteria\n\n1. A CSV downloads\n2. It has a header row\n";

	it("previews the whole new body without writing", () => {
		const result = createRefinedStory({ story, epic, preview: true });

		expect(result).toEqual({
			status: "ready",
			diff: expect.stringContaining("+1. A CSV downloads"),
			title: { from: "", to: "Export a report" },
		});
		expect(mockExec).not.toHaveBeenCalled();
		expect(mockGraphql).not.toHaveBeenCalled();
	});

	it("creates the issue and makes it a sub-issue of the epic", () => {
		mockExec.mockReturnValue("https://github.com/acme/widgets/issues/31\n");

		const result = createRefinedStory({ story, epic, preview: false });

		expect(result).toEqual({ status: "created", number: 31, body });
		const [command, args, options] = mockExec.mock.calls[0];
		expect(command).toBe("gh");
		expect(args).toEqual([
			"issue",
			"create",
			"--repo",
			"acme/widgets",
			"--title",
			"Export a report",
			"--body-file",
			"-",
		]);
		expect(options.input).toBe(body);
		const add = mockGraphql.mock.calls.find(([q]) => q.includes("addSubIssue"));
		expect(add?.[1]).toEqual({ issueId: "I_12", subIssueId: "I_31" });
	});

	it("throws gh's error so the pane can show it", () => {
		mockExec.mockImplementation(() => {
			throw Object.assign(new Error("failed"), { stderr: "HTTP 403" });
		});

		expect(() => createRefinedStory({ story, epic, preview: false })).toThrow(
			"HTTP 403",
		);
	});
});

describe("closeRefinedStory", () => {
	it("closes the story as not planned and takes it off the epic", () => {
		mockExec.mockReturnValue("");

		closeRefinedStory({ repo: "acme/widgets", number: 15, epic });

		expect(mockExec.mock.calls[0][1]).toEqual([
			"issue",
			"close",
			"15",
			"--repo",
			"acme/widgets",
			"--reason",
			"not planned",
		]);
		const remove = mockGraphql.mock.calls.find(([q]) =>
			q.includes("removeSubIssue"),
		);
		expect(remove?.[1]).toEqual({ issueId: "I_12", subIssueId: "I_15" });
	});
});

describe("saveEpicOrder", () => {
	it("chains each story after the one before it in the new order", () => {
		mockGraphql.mockImplementation((query: string) =>
			query.includes("subIssues")
				? JSON.stringify({
						data: {
							repository: {
								issue: {
									id: "EPIC",
									subIssues: {
										nodes: [13, 14, 15].map((number) => ({
											id: `S${number}`,
											number,
											repository: { nameWithOwner: "acme/widgets" },
										})),
									},
								},
							},
						},
					})
				: "{}",
		);

		saveEpicOrder({
			epic,
			stories: [15, 13, 14].map((number) => ({ repo: "acme/widgets", number })),
		});

		const moves = mockGraphql.mock.calls
			.filter(([q]) => q.includes("reprioritizeSubIssue"))
			.map(([, vars]) => vars);
		expect(moves).toEqual([
			{ issueId: "EPIC", subIssueId: "S13", afterId: "S15" },
			{ issueId: "EPIC", subIssueId: "S14", afterId: "S13" },
		]);
	});
});
