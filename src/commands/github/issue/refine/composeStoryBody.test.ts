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
	checkboxGivenWhenThen,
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
	[
		"checkbox Given/When/Then items over unindented lines with a blank line between them",
		checkboxGivenWhenThen,
		{
			criteria: [
				"**Given** I have a profile,\n**When** I create a cover letter without providing a job,\n**Then** a draft letter is generated from my own details.",
				"**Given** I have a job ad,\n**When** I create a cover letter for it,\n**Then** the letter addresses the job.",
			],
		},
	],
];

const numbered = fixtures.filter(([, body]) =>
	[givenWhenThen, inlineNarrativeWithTrailer, crlfWithQuestions].includes(body),
);

describe("composeStoryBody round trip", () => {
	it.each(numbered)(
		"leaves %s byte for byte when nothing was edited",
		(_, body, edit) => {
			expect(composeStoryBody(body, edit)).toBe(body);
		},
	);

	it.each(fixtures)(
		"leaves %s byte for byte once its list is numbered",
		(_, body, edit) => {
			const reshaped = composeStoryBody(body, edit);
			expect(composeStoryBody(reshaped, edit)).toBe(reshaped);
		},
	);

	it.each(fixtures)(
		"changes only the edited criterion for %s",
		(_, original, edit) => {
			const body = composeStoryBody(original, edit);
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
		const [, original, edit] = fixtures[0];
		const body = composeStoryBody(original, edit);
		const after = composeStoryBody(body, {
			...edit,
			narrative: { ...edit.narrative!, soThat: "I know why I kept it" },
		});
		expect(changes(body, after)).toEqual([
			"-**So that** I remember what it was for and can judge whether it still fits.\n",
			"+**So that** I know why I kept it.\n",
		]);
	});

	it("renders a checkbox list as a numbered list at the list's indent", () => {
		const [, body, edit] = fixtures[2];
		const after = composeStoryBody(body, {
			...edit,
			criteria: [edit.criteria[0], edit.criteria[1], "Staff downloads match."],
		});
		expect(after).toBe(
			[
				"Receipts (PDF and Word) are always A4. Some regions use Letter paper.",
				"",
				"  ## Acceptance Criteria",
				"  1. **Given** a Letter locale, **When** I export a receipt, **Then** it's on Letter (8.5 × 11 in).",
				"  2. **Given** any other locale (e.g. Australia), **When** I export, **Then** it's still A4.",
				"  3. Staff downloads match.",
			].join("\n"),
		);
	});

	it("renumbers a repeated 1. list sequentially when a criterion is appended", () => {
		const [, body, edit] = fixtures[1];
		const after = composeStoryBody(body, {
			...edit,
			criteria: [...edit.criteria, "The reminder is logged"],
		});
		expect(changes(body, after)).toEqual([
			"-1. Tapping it sends the reader a message with the due date",
			"+2. Tapping it sends the reader a message with the due date\n3. The reminder is logged",
		]);
	});

	it("reads each checkbox Given/When/Then item over unindented lines as one criterion", () => {
		const [, body, edit] = fixtures[6];
		const after = composeStoryBody(body, edit);
		expect(changes(body, after)).toEqual([
			"-- [ ] **Given** I have a profile, \n**When** I create a cover letter without providing a job, \n**Then** a draft letter is generated from my own details.\n",
			"+1. **Given** I have a profile,\n   **When** I create a cover letter without providing a job,\n   **Then** a draft letter is generated from my own details.\n",
			"-- [ ] **Given** I have a job ad, \n**When** I create a cover letter for it, \n**Then** the letter addresses the job.\n",
			"+2. **Given** I have a job ad,\n   **When** I create a cover letter for it,\n   **Then** the letter addresses the job.\n",
		]);
	});

	it("replaces a checkbox Given/When/Then list in a heading of any level or casing without appending another", () => {
		const [, body] = fixtures[6];
		const after = composeStoryBody(body, {
			criteria: ["Only this criterion."],
		});
		expect(after).toBe(
			[
				"A reader can draft a cover letter without a job ad.",
				"",
				"### ACCEPTANCE CRITERIA",
				"",
				"1. Only this criterion.",
				"",
				"## Notes",
				"",
				"- Tone follows the profile settings.",
				"",
			].join("\n"),
		);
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
		const [, original, edit] = fixtures[0];
		const body = composeStoryBody(original, edit);
		const { narrative: _ignored, ...rest } = edit;
		expect(composeStoryBody(body, rest)).toBe(body);
	});
});
