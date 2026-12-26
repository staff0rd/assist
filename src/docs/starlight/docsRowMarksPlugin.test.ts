import { describe, expect, it, vi } from "vitest";
import { docsRowMarksPlugin } from "./docsRowMarksPlugin";
import type { HastNode } from "./headingOf";
import { rowMark } from "./rowMark";

const element = (
	tagName: string,
	children: HastNode[],
	properties = {},
): HastNode => ({ type: "element", tagName, properties, children });

function visit(...inCell: HastNode[]) {
	const ctx = { setProperty: vi.fn(), removeNode: vi.fn() };
	const row = element("tr", [element("td", inCell)]);
	docsRowMarksPlugin.element.visit(row, ctx);
	return { ctx, row };
}

describe("docsRowMarksPlugin", () => {
	it("moves the mark in a cell onto its row", () => {
		const { hName, hProperties } = rowMark("assist-diff-added").data as {
			hName: string;
			hProperties: Record<string, string>;
		};
		const mark = element(hName, [], hProperties);
		const { ctx, row } = visit(mark, { type: "text" });
		expect(ctx.setProperty).toHaveBeenCalledWith(row, "className", [
			"assist-diff-added",
		]);
		expect(ctx.removeNode).toHaveBeenCalledWith(mark);
	});

	it("leaves an unmarked row alone", () => {
		const { ctx } = visit(element("span", []), { type: "text" });
		expect(ctx.setProperty).not.toHaveBeenCalled();
		expect(ctx.removeNode).not.toHaveBeenCalled();
	});
});
