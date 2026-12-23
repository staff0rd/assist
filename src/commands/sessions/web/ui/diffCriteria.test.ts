// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { removeCriterion } from "./AcceptanceCriteriaOutline/useCriteriaOutline/removeCriterion";
import { diffCriteria } from "./diffCriteria";
import { criterionWords } from "./diffCriteria/criterionWords";
import { followEdit } from "./diffCriteria/followEdit";
import { linkCriteria } from "./diffCriteria/linkCriteria";
import { restoreCriterion } from "./diffCriteria/restoreCriterion";
import type { AcceptanceCriterion } from "./splitAcceptanceCriteria";

/** One criterion a line, with a leading `>` for each level. */
const outline = (...lines: string[]): AcceptanceCriterion[] =>
	lines.map((line) => {
		const text = line.replace(/^>*/, "");
		return { text, depth: line.length - text.length };
	});

const lines = (items: AcceptanceCriterion[]) =>
	items.map(({ text, depth }) => ">".repeat(depth) + text);

function describeDiff(
	was: AcceptanceCriterion[],
	now: AcceptanceCriterion[],
	links = linkCriteria(was, now),
) {
	const { changes, removed, count } = diffCriteria(was, now, links);
	const marks = [
		...[...changes].map(([index, change]) => ({
			order: change.order,
			mark: [
				change.kind,
				now[index].text,
				...(change.was === undefined ? [] : [`was "${change.was}"`]),
				...(change.from === undefined ? [] : [`from ${change.from}`]),
			].join(" "),
		})),
		...removed.map(({ order, text, number }) => ({
			order,
			mark: `removed ${text} from ${number}`,
		})),
	].sort((a, b) => a.order - b.order);
	expect(marks.map(({ order }) => order)).toEqual([...marks.keys()]);
	expect(count).toBe(marks.length);
	return marks.map(({ mark }) => mark);
}

describe("diffCriteria", () => {
	it("marks reworded, moved, removed and added criteria in shown order", () => {
		const was = outline(
			"The report page has an Export button",
			"The file has one row per line in the report",
			">Dates use the format DD/MM/YYYY",
			">Hidden columns are left out",
			"The file is emailed to the user",
			"An empty report can still be exported",
		);
		const now = outline(
			"The report page has an Export button for managers",
			"The file has one row per line in the report",
			">Dates use the format YYYY-MM-DD",
			"Hidden columns are left out",
			"An empty report can still be exported",
			"Names include today's calendar week",
		);
		expect(describeDiff(was, now)).toEqual([
			'changed The report page has an Export button for managers was "The report page has an Export button"',
			'changed Dates use the format YYYY-MM-DD was "Dates use the format DD/MM/YYYY"',
			"changed Hidden columns are left out from 2.2",
			"removed The file is emailed to the user from 3",
			"added Names include today's calendar week",
		]);
	});

	it("does not mark criteria that are only renumbered", () => {
		const was = outline("alpha", "bravo", ">charlie", "delta");
		expect(
			describeDiff(was, outline("new", "bravo", ">charlie", "delta")),
		).toEqual(["removed alpha from 1", "added new"]);
	});

	it("marks only the criterion that changed order", () => {
		const was = outline("alpha", "bravo", "charlie", "delta");
		expect(
			describeDiff(was, outline("delta", "alpha", "bravo", "charlie")),
		).toEqual(["changed delta from 4"]);
	});

	it("marks a criterion under a different parent, but not its children", () => {
		const was = outline("alpha", ">bravo", ">>charlie", "delta", ">echo");
		expect(
			describeDiff(
				was,
				outline("alpha", "delta", ">echo", ">bravo", ">>charlie"),
			),
		).toEqual(["changed bravo from 1.1"]);
	});

	it("shows a removed criterion after new ones nested in the one before", () => {
		const was = outline("alpha", "bravo");
		const now = outline("alpha", ">new");
		expect(describeDiff(was, now)).toEqual([
			"added new",
			"removed bravo from 2",
		]);
	});

	it("ignores spacing", () => {
		expect(
			describeDiff(outline("alpha  bravo"), outline("alpha bravo ")),
		).toEqual([]);
	});
});

describe("followEdit", () => {
	it("keeps a criterion linked when a blank one is added above it", () => {
		const items = outline("alpha", "", "bravo");
		expect(
			followEdit([0, 1], { items, index: 2, origins: [0, 1, null] }),
		).toEqual([0, null, 1]);
	});
});

describe("restoreCriterion", () => {
	const was = outline("alpha", "bravo", ">charlie", ">>delta", ">echo", "golf");

	function remove(...texts: string[]) {
		let state = { items: was, links: linkCriteria(was, was) };
		for (const text of texts) {
			const index = state.items.findIndex((item) => item.text === text);
			const edit = removeCriterion(state.items, index, new Set());
			state = { items: edit.items, links: followEdit(state.links, edit) };
		}
		const restore = (text: string) => {
			const old = was.findIndex((item) => item.text === text);
			const edit = restoreCriterion(was, state.items, state.links, old);
			state = { items: edit.items, links: followEdit(state.links, edit) };
			expect(edit.items[edit.index].text).toBe(text);
			expect(edit.origins).toHaveLength(edit.items.length);
			return state;
		};
		return { state, restore };
	}

	it.each(["alpha", "bravo", "charlie", "delta", "echo", "golf"])(
		"undoes deleting %s, putting what was under it back too",
		(text) => {
			const { items, links } = remove(text).restore(text);
			expect(lines(items)).toEqual(lines(was));
			expect(describeDiff(was, items, links)).toEqual([]);
		},
	);

	it("restores nested deletions from the outside in", () => {
		const { restore } = remove("bravo", "charlie");
		expect(lines(restore("bravo").items)).toEqual(
			lines(outline("alpha", "bravo", ">delta", ">echo", "golf")),
		);
		expect(lines(restore("charlie").items)).toEqual(lines(was));
	});

	it("brings back the removed criterion it was under, to keep its level", () => {
		const { restore } = remove("bravo", "charlie", "delta", "echo");
		expect(lines(restore("delta").items)).toEqual(
			lines(outline("alpha", "bravo", ">charlie", ">>delta", "golf")),
		);
	});

	it("leaves no blank criterion after all were deleted", () => {
		const { state, restore } = remove(...was.map((item) => item.text));
		expect(lines(state.items)).toEqual([""]);
		expect(lines(restore("golf").items)).toEqual(["golf"]);
	});

	it("does not nest a new criterion under the restored one", () => {
		const now = outline("alpha", ">new");
		const before = outline("alpha", "bravo");
		const links = linkCriteria(before, now);
		expect(lines(restoreCriterion(before, now, links, 1).items)).toEqual([
			"alpha",
			">new",
			"bravo",
		]);
	});
});

describe("criterionWords", () => {
	it("marks only the words that differ, and keeps the current text whole", () => {
		const now = "Dates use `YYYY` in files";
		const words = criterionWords("Dates use `DD` in every file", now);
		expect(words.filter(({ kind }) => kind !== "same")).toEqual([
			{ kind: "del", text: "DD" },
			{ kind: "ins", text: "YYYY" },
			{ kind: "del", text: "every file" },
			{ kind: "ins", text: "files" },
		]);
		const current = words.filter(({ kind }) => kind !== "del");
		expect(current.map(({ text }) => text).join("")).toBe(now);
	});
});
