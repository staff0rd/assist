import { describe, expect, it } from "vitest";
import { newestJournalEntries } from "./newestJournalEntries";

const journal = [
	"# Journal",
	"",
	"## 5 Dec",
	"newest",
	"",
	"## 4 Dec",
	"### detail",
	"middle",
	"## 3 Dec",
	"older",
	"## 2 Dec",
	"oldest",
].join("\n");

describe("newestJournalEntries", () => {
	it("keeps the first entries and drops the preamble and older ones", () => {
		expect(newestJournalEntries(journal, 3)).toBe(
			"## 5 Dec\nnewest\n\n## 4 Dec\n### detail\nmiddle\n## 3 Dec\nolder",
		);
	});

	it("returns every entry when there are fewer than asked", () => {
		expect(newestJournalEntries("## a\none\n## b\ntwo\n", 3)).toBe(
			"## a\none\n## b\ntwo",
		);
	});

	it("returns nothing when there are no entries", () => {
		expect(newestJournalEntries("just text", 3)).toBe("");
	});
});
