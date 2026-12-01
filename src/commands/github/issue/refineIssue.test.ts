import { execFileSync as execFileSyncFn } from "node:child_process";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as childProcessMockModule from "../../../test/mocks/childProcessMock";

const execFileSync = vi.mocked(execFileSyncFn);
const mockRequestPreviewDecision = vi.fn();
const mockReadStdin = vi.fn();
const mockGraphql = vi.fn();

vi.mock("node:child_process", async () =>
	(
		await vi.importActual<typeof childProcessMockModule>(
			"../../../test/mocks/childProcessMock",
		)
	).childProcessMock(),
);
vi.mock("../../sessions/shared/requestPreviewDecision", () => ({
	requestPreviewDecision: (request: unknown) =>
		mockRequestPreviewDecision(request),
}));
vi.mock("../../backlog/import/readStdinBuffer", () => ({
	readStdinBuffer: () => mockReadStdin(),
}));
vi.mock("../../../shared/runGhGraphqlJson", () => ({
	runGhGraphqlJson: (...args: unknown[]) => mockGraphql(...args),
}));

import { refineIssue } from "./refineIssue";

function story(number: number, title: string) {
	return {
		number,
		repo: "acme/widgets",
		title,
		narrative: { asA: "user", iWant: "a thing", soThat: "it helps" },
		criteria: [`Criterion of ${number}`],
	};
}

const pushedBody =
	"As a user, I want a thing, so that it helps.\n\n## Acceptance criteria\n\n1. Criterion of 13\n";

function ghIssues(bodies: Record<string, { title: string; body: string }>) {
	execFileSync.mockImplementation((_command, args) => {
		const issue = bodies[String(args?.[2])];
		return JSON.stringify({
			...issue,
			updatedAt: "2026-11-01T00:00:00Z",
			url: `https://github.com/acme/widgets/issues/${args?.[2]}`,
		});
	});
}

function subIssues(...numbers: number[]) {
	mockGraphql.mockReturnValue(
		JSON.stringify({
			data: {
				repository: {
					issue: {
						subIssues: {
							nodes: numbers.map((number) => ({
								number,
								repository: { nameWithOwner: "acme/widgets" },
							})),
						},
					},
				},
			},
		}),
	);
}

function previewed() {
	return JSON.parse(mockRequestPreviewDecision.mock.calls[0][0].body);
}

let errored: string[];

beforeEach(() => {
	vi.clearAllMocks();
	execFileSync.mockReset();
	errored = [];
	vi.spyOn(console, "log").mockImplementation(() => {});
	vi.spyOn(console, "error").mockImplementation((message: string) => {
		errored.push(message);
	});
	vi.spyOn(process, "exit").mockImplementation(((code?: number) => {
		throw new Error(`process.exit(${code})`);
	}) as never);
	mockReadStdin.mockResolvedValue(
		Buffer.from(
			JSON.stringify({
				epic: { number: 12, repo: "acme/widgets" },
				stories: [story(15, "Third"), story(13, "First"), story(14, "Second")],
			}),
		),
	);
});

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllEnvs();
});

describe("refineIssue", () => {
	it("refuses outside an assist session without touching GitHub", async () => {
		vi.stubEnv("ASSIST_SESSION", "");
		vi.stubEnv("ASSIST_SESSION_ID", "");

		await expect(refineIssue({ json: "-" })).rejects.toThrow("process.exit(1)");

		expect(errored.join("\n")).toMatch(/only runs in an assist session/);
		expect(execFileSync).not.toHaveBeenCalled();
		expect(mockGraphql).not.toHaveBeenCalled();
		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
	});

	it("opens one pane in the epic's sub-issue order, marking stories that already match GitHub", async () => {
		vi.stubEnv("ASSIST_SESSION", "1");
		vi.stubEnv("ASSIST_SESSION_ID", "s1");
		subIssues(13, 14, 15);
		ghIssues({
			"13": { title: "First", body: pushedBody },
			"14": { title: "Second", body: "Old body" },
			"15": { title: "Third", body: "Old body" },
		});
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "approve",
			body: JSON.stringify([
				{ number: 13, repo: "acme/widgets", pushed: true, verdicts: ["ok"] },
			]),
		});

		await refineIssue({ json: "-" });

		const request = mockRequestPreviewDecision.mock.calls[0][0];
		expect(request.kind).toBe("github-issue-refine");
		expect(
			previewed().stories.map(
				(s: { number: number; matchesGitHub: boolean }) => [
					s.number,
					s.matchesGitHub,
				],
			),
		).toEqual([
			[13, true],
			[14, false],
			[15, false],
		]);
		expect(
			execFileSync.mock.calls.filter((call) => call[1]?.[1] === "edit"),
		).toEqual([]);
		expect(console.log).toHaveBeenCalledWith(
			expect.stringContaining("acme/widgets#13: pushed; criteria 1 good"),
		);
	});
});
