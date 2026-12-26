import { describe, expect, it } from "vitest";
import { type DiffBlock, diffBlocks } from "./diffBlocks";

const block = (key: string): DiffBlock<string> => ({ key, node: key });
const container = (
	name: string,
	kind: string,
	children: string[],
): DiffBlock<string> => ({
	key: `${name}:${children.join(",")}`,
	node: name,
	container: kind,
	children: children.map(block),
});
const blocks = (...keys: string[]) => keys.map(block);

describe("diffBlocks", () => {
	it("reports nothing for identical blocks", () => {
		expect(diffBlocks(blocks("a", "b"), blocks("a", "b"))).toEqual({
			added: [],
			removed: [],
			reworded: [],
		});
	});

	it("marks inserted blocks as added", () => {
		expect(diffBlocks(blocks("a", "c"), blocks("a", "b", "c")).added).toEqual([
			"b",
		]);
	});

	it("puts a changed block's old version before its new one", () => {
		expect(diffBlocks(blocks("a", "b", "c"), blocks("a", "B", "c"))).toEqual({
			added: ["B"],
			removed: [{ nodes: ["b"], before: "B" }],
			reworded: [],
		});
	});

	it("puts a deleted block after the block preceding it", () => {
		expect(diffBlocks(blocks("a", "b", "c"), blocks("a", "c")).removed).toEqual(
			[{ nodes: ["b"], after: "a" }],
		);
		expect(diffBlocks(blocks("a", "b"), blocks("a")).removed).toEqual([
			{ nodes: ["b"], after: "a" },
		]);
	});

	it("appends removed blocks to the parent when nothing is left", () => {
		expect(diffBlocks(blocks("a"), []).removed).toEqual([
			{ nodes: ["a"], parent: undefined },
		]);
	});

	it("keeps consecutive removals together in order", () => {
		expect(
			diffBlocks(blocks("a", "b", "c", "d"), blocks("a", "d")).removed,
		).toEqual([{ nodes: ["b", "c"], after: "a" }]);
	});

	it("diffs the items of a changed list rather than the whole list", () => {
		const diff = diffBlocks(
			[block("intro"), container("old", "list", ["x", "y", "z"])],
			[block("intro"), container("new", "list", ["x", "Y", "z", "w"])],
		);
		expect(diff).toEqual({
			added: ["Y", "w"],
			removed: [{ nodes: ["y"], before: "Y" }],
			reworded: [],
		});
	});

	it("appends removed rows after the last row", () => {
		const diff = diffBlocks(
			[container("old", "table", ["head", "r1", "r2"])],
			[container("new", "table", ["head", "r1"])],
		);
		expect(diff.removed).toEqual([{ nodes: ["r2"], after: "r1" }]);
	});

	it("does not pair containers of different kinds", () => {
		const diff = diffBlocks(
			[container("old", "list:false", ["x"])],
			[container("new", "list:true", ["x"])],
		);
		expect(diff).toEqual({
			added: ["new"],
			removed: [{ nodes: ["old"], before: "new" }],
			reworded: [],
		});
	});

	describe("reworded text", () => {
		const prose = (text: string, rewordable = "paragraph") => ({
			key: text,
			node: text,
			rewordable,
			text: { all: text, opening: text },
		});
		const was = "The pane lists every changed file, largest first";
		const now = "The pane lists every changed file, newest first";
		const other = "Resolved comments disappear after ten minutes";

		it("pairs a paragraph that shares most of its words", () => {
			expect(diffBlocks([prose(was)], [prose(now)])).toEqual({
				added: [],
				removed: [],
				reworded: [{ was, now }],
			});
		});

		it("keeps a mostly rewritten paragraph as removed and added", () => {
			expect(diffBlocks([prose(was)], [prose(other)])).toEqual({
				added: [other],
				removed: [{ nodes: [was], before: other }],
				reworded: [],
			});
		});

		it("does not pair a heading whose level changed", () => {
			const diff = diffBlocks(
				[prose(was, "heading:2")],
				[prose(now, "heading:3")],
			);
			expect(diff.reworded).toEqual([]);
		});

		it("pairs the most similar text and places the rest around it", () => {
			expect(
				diffBlocks([prose(other), prose(was)], [prose(now), prose("New")]),
			).toEqual({
				added: ["New"],
				removed: [{ nodes: [other], before: now }],
				reworded: [{ was, now }],
			});
		});
	});
});
