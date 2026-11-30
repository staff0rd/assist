import { diffLines } from "diff";
import { describe, expect, it } from "vitest";
import { composeStoryBody } from "./composeStoryBody";
import type { RefineStory } from "./refineStoriesSchema";
import { storyBodyFixtures } from "./storyBodyFixtures";

const {
	threeLineNarrative,
	repeatedOnes,
	indentedHeading,
	givenWhenThen,
	inlineNarrativeWithTrailer,
	crlfWithQuestions,
} = storyBodyFixtures;

type Edit = Pick<RefineStory, "narrative" | "criteria">;

function changes(before: string, after: string) {
	return diffLines(before, after)
		.filter((part) => part.added || part.removed)
		.map((part) => `${part.added ? "+" : "-"}${part.value}`);
}

const fixtures: [string, string, Edit][] = [
	[
		"a three-line bold narrative with a preamble and Given/When/Then checkboxes",
		threeLineNarrative,
		{
			narrative: {
				asA: "reader (or the librarian helping me) looking at a saved list later",
				iWant: "to see the search it was built from",
				soThat:
					"I remember what it was for and can judge whether it still fits.",
			},
			criteria: [
				"**Given** a list that was created from a search, **When** I open it, **Then** I can view the search that built it.",
				"**Given** I am naming a new list, **When** the search is known, **Then** a sensible name is suggested, which I can change.",
			],
		},
	],
	[
		"repeated 1. numbering and no trailing newline",
		repeatedOnes,
		{
			criteria: [
				"A librarian sees a remind button on a reader with an overdue book",
				"Tapping it sends the reader a message with the due date",
			],
		},
	],
	[
		"an indented heading and ticked checkboxes",
		indentedHeading,
		{
			criteria: [
				"**Given** a Letter locale, **When** I export a receipt, **Then** it's on Letter (8.5 × 11 in).",
				"**Given** any other locale (e.g. Australia), **When** I export, **Then** it's still A4.",
				"Staff downloads follow the same rule.",
			],
		},
	],
	[
		"a multi-line Given/When/Then criterion between Why/What and Notes/Refs",
		givenWhenThen,
		{
			criteria: [
				"Given a staff member with the queue open,\nWhen a new urgent request arrives,\nThen it is highlighted in the queue.",
			],
		},
	],
	[
		"an inline narrative and a paragraph after the list",
		inlineNarrativeWithTrailer,
		{
			narrative: {
				asA: "reader",
				iWant: "to see my progress and be recognised as I go",
				soThat: "I stay motivated and know what's next",
			},
			criteria: [
				"The reader sees their steps, each showing whether it's done.",
				"The reader can do steps in any order.",
				'Reader-facing wording never says "ready".',
			],
		},
	],
	[
		"CRLF line endings, a design link and Questions",
		crlfWithQuestions,
		{
			criteria: [
				"The default template matches the journey defined in #1351.",
				"Step numbers are unique.",
			],
		},
	],
];

describe("composeStoryBody round trip", () => {
	it.each(fixtures)(
		"leaves %s byte for byte when nothing was edited",
		(_, body, edit) => {
			expect(composeStoryBody(body, edit)).toBe(body);
		},
	);

	it.each(fixtures)(
		"changes only the edited criterion for %s",
		(_, body, edit) => {
			const criteria = [...edit.criteria];
			criteria[0] = "A brand new first criterion.";
			const after = composeStoryBody(body, { ...edit, criteria });

			const changed = changes(body, after);
			expect(changed.filter((c) => c.startsWith("+")).join("")).toContain(
				"A brand new first criterion.",
			);
			expect(changed.filter((c) => c.startsWith("-")).join("")).toContain(
				edit.criteria[0].split("\n")[0],
			);
			expect(after.split(/\r?\n/).length - body.split(/\r?\n/).length).toBe(
				1 - edit.criteria[0].split("\n").length,
			);
			expect(composeStoryBody(after, { ...edit, criteria })).toBe(after);
		},
	);
});

describe("composeStoryBody edits", () => {
	it("rewrites just the so-that clause of a three-line bold narrative", () => {
		const [, body, edit] = fixtures[0];
		const after = composeStoryBody(body, {
			...edit,
			narrative: { ...edit.narrative!, soThat: "I know why I kept it" },
		});
		expect(changes(body, after)).toEqual([
			"-**So that** I remember what it was for and can judge whether it still fits.\n",
			"+**So that** I know why I kept it.\n",
		]);
	});

	it("keeps the item's checkbox and marker when a checkbox criterion is reworded", () => {
		const [, body, edit] = fixtures[2];
		const after = composeStoryBody(body, {
			...edit,
			criteria: [edit.criteria[0], edit.criteria[1], "Staff downloads match."],
		});
		expect(changes(body, after)).toEqual([
			"-  - [x] Staff downloads follow the same rule.",
			"+  - [x] Staff downloads match.",
		]);
	});

	it("appends a criterion in the list's own style and keeps 1. numbering", () => {
		const [, body, edit] = fixtures[1];
		const after = composeStoryBody(body, {
			...edit,
			criteria: [...edit.criteria, "The reminder is logged"],
		});
		expect(after).toBe(`${body}\n1. The reminder is logged`);
	});

	it("renumbers sequential items when criteria are reordered", () => {
		const [, body, edit] = fixtures[4];
		const [a, b, c] = edit.criteria;
		const after = composeStoryBody(body, { ...edit, criteria: [b, a, c] });
		expect(after).toContain(
			"1. The reader can do steps in any order.\n2. The reader sees their steps, each showing whether it's done.\n3.",
		);
		expect(after).toContain(
			"\n\nPart of epic #62. Sub-tasks are listed below.\n",
		);
	});

	it("writes a new multi-line criterion with continuation lines under the marker", () => {
		const [, body] = fixtures[3];
		const after = composeStoryBody(body, {
			criteria: ["Given A,\nWhen B,\nThen C."],
		});
		expect(after).toContain("1. Given A,\n   When B,\n   Then C.\n\n## Notes");
	});

	it("keeps CRLF line endings on new lines", () => {
		const [, body, edit] = fixtures[5];
		const after = composeStoryBody(body, {
			...edit,
			criteria: [...edit.criteria, "Templates are versioned."],
		});
		expect(after).toContain(
			"2. Step numbers are unique.\r\n3. Templates are versioned.\r\n\r\n## Questions",
		);
		expect(after.replaceAll("\r\n", "")).not.toContain("\n");
	});

	it("adds a narrative and an acceptance criteria section when the body has neither", () => {
		expect(
			composeStoryBody("Some context.", {
				narrative: { asA: "admin", iWant: "a thing", soThat: "it helps." },
				criteria: ["One", "Two"],
			}),
		).toBe(
			"As an admin, I want a thing, so that it helps.\n\nSome context.\n\n## Acceptance criteria\n\n1. One\n2. Two\n",
		);
	});

	it("leaves the narrative alone when the payload has none", () => {
		const [, body, edit] = fixtures[0];
		const { narrative: _ignored, ...rest } = edit;
		expect(composeStoryBody(body, rest)).toBe(body);
	});
});
