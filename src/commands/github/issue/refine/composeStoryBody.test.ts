import { describe, expect, it } from "vitest";
import { composeStoryBody } from "./composeStoryBody";

const story = {
	narrative: {
		asA: "job seeker",
		iWant: "to save a search",
		soThat: "I can rerun it.",
	},
	criteria: ["A search can be saved", "Saved searches are listed"],
};

describe("composeStoryBody", () => {
	it("replaces the narrative line and criteria list, keeping the rest of the body", () => {
		const body = [
			"As a user, I want stuff, so that things.",
			"",
			"## Background",
			"",
			"Context stays.",
			"",
			"## Acceptance criteria",
			"",
			"1. Old one",
			"2. Old two",
			"",
			"## Notes",
			"",
			"Keep me.",
		].join("\n");

		expect(composeStoryBody(body, story)).toBe(
			[
				"As a job seeker, I want to save a search, so that I can rerun it.",
				"",
				"## Background",
				"",
				"Context stays.",
				"",
				"## Acceptance criteria",
				"",
				"1. A search can be saved",
				"2. Saved searches are listed",
				"",
				"## Notes",
				"",
				"Keep me.",
			].join("\n"),
		);
	});

	it("replaces a narrative split over As a / I want / so that lines", () => {
		const body =
			"**As a** user\n**I want** stuff\n**so that** things\n\n## Acceptance criteria\n\n1. Old";
		expect(composeStoryBody(body, story)).toBe(
			"As a job seeker, I want to save a search, so that I can rerun it.\n\n## Acceptance criteria\n\n1. A search can be saved\n2. Saved searches are listed",
		);
	});

	it("adds the narrative and an acceptance criteria section when the body has neither", () => {
		expect(composeStoryBody("Some context.", story)).toBe(
			"As a job seeker, I want to save a search, so that I can rerun it.\n\nSome context.\n\n## Acceptance criteria\n\n1. A search can be saved\n2. Saved searches are listed\n",
		);
	});

	it("is stable once the story has been composed", () => {
		const once = composeStoryBody("", story);
		expect(composeStoryBody(once, story)).toBe(once);
	});

	it("uses an before a vowel", () => {
		const body = composeStoryBody("", {
			...story,
			narrative: { ...story.narrative, asA: "admin" },
		});
		expect(body.startsWith("As an admin,")).toBe(true);
	});
});
