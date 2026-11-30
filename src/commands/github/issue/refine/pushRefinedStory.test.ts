import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockReadIssue = vi.fn();
const mockEditBodyFile = vi.fn();

vi.mock("../readIssue", () => ({
	readIssue: (...args: unknown[]) => mockReadIssue(...args),
}));
vi.mock("../editIssueBodyFile", () => ({
	editIssueBodyFile: (...args: unknown[]) => mockEditBodyFile(...args),
}));

import { diffRefinedStory } from "./diffRefinedStory";
import { pushRefinedStory } from "./pushRefinedStory";
import { storyBodyFixtures } from "./storyBodyFixtures";

const { givenWhenThen } = storyBodyFixtures;

const story = {
	number: 14,
	repo: "acme/widgets",
	title: "Highlight urgent requests",
	criteria: ["An urgent request is highlighted in the queue."],
};

function onGitHub(body: string, title = story.title) {
	mockReadIssue.mockReturnValue({
		title,
		body,
		updatedAt: "2026-11-30T00:00:00Z",
		url: "https://github.com/acme/widgets/issues/14",
	});
}

beforeEach(() => {
	vi.clearAllMocks();
	process.env.ASSIST_STORE_DIR = mkdtempSync(join(tmpdir(), "assist-refine-"));
});

afterEach(() => {
	delete process.env.ASSIST_STORE_DIR;
});

describe("pushRefinedStory", () => {
	it("refuses with what changed when the body moved on GitHub after the pane opened", () => {
		onGitHub(`${givenWhenThen}Added by someone else.\n`);

		const result = pushRefinedStory({ story, openedBody: givenWhenThen });

		expect(result.status).toBe("changed");
		expect(result.status === "changed" && result.diff).toContain(
			"+Added by someone else.",
		);
		expect(mockEditBodyFile).not.toHaveBeenCalled();
	});

	it("writes the body the diff showed, splicing into the current body, and leaves the title alone when unchanged", () => {
		onGitHub(givenWhenThen);
		const preview = diffRefinedStory({ story, openedBody: givenWhenThen });

		const result = pushRefinedStory({ story, openedBody: givenWhenThen });

		expect(preview.status).toBe("ready");
		expect(preview.status === "ready" && preview.title).toBeUndefined();
		expect(result.status).toBe("pushed");
		const [, , bodyPath, title] = mockEditBodyFile.mock.calls[0];
		expect(title).toBeUndefined();
		const written = readFileSync(bodyPath, "utf8");
		expect(result.status === "pushed" && result.body).toBe(written);
		expect(written).toBe(
			givenWhenThen.replace(
				"1. Given a staff member with the queue open,\n   When a new urgent request arrives,\n   Then it is highlighted in the queue.",
				"1. An urgent request is highlighted in the queue.",
			),
		);
	});

	it("passes the title only when it changed", () => {
		onGitHub(givenWhenThen, "Old title");

		expect(
			diffRefinedStory({ story, openedBody: givenWhenThen }),
		).toMatchObject({
			title: { from: "Old title", to: story.title },
		});
		pushRefinedStory({ story, openedBody: givenWhenThen });

		expect(mockEditBodyFile.mock.calls[0][3]).toBe(story.title);
	});
});
