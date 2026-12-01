import { describe, expect, it } from "vitest";
import { bodyLines } from "./bodyLines";
import { parseCriteriaList } from "./parseCriteriaList";

const texts = (lines: string[]) =>
	parseCriteriaList(bodyLines(lines.join("\n")))?.items.map((i) => i.text);

describe("parseCriteriaList", () => {
	it("reads a checkbox Given/When/Then item over unindented lines as one criterion", () => {
		expect(
			texts([
				"- [ ] **Given** I have a profile, ",
				"**When** I create a cover letter, ",
				"**Then** a draft is generated.",
				"",
				"- [ ] **Given** a job ad,",
				"**When** I create a letter,",
				"**Then** it addresses the job.",
			]),
		).toEqual([
			"**Given** I have a profile, \n**When** I create a cover letter,\n**Then** a draft is generated.",
			"**Given** a job ad,\n**When** I create a letter,\n**Then** it addresses the job.",
		]);
	});

	it("ends the list at an unindented paragraph after a blank line", () => {
		const list = parseCriteriaList(
			bodyLines(["1. One", "continued", "", "Trailing paragraph."].join("\n")),
		);
		expect(list?.items.map((i) => i.text)).toEqual(["One\ncontinued"]);
		expect(list?.end).toBe(2);
	});
});
