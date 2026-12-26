import { describe, expect, it, vi } from "vitest";
import { applyBlockDiff } from "./applyBlockDiff";
import { diffBlocks } from "./diffBlocks";
import { type MdastNode, toDiffBlocks } from "./toDiffBlocks";
import type { DiffUnit } from "./toDiffUnits";

function context() {
	return {
		source: "",
		setProperty: vi.fn(),
		replaceNode: vi.fn(),
		insertBefore: vi.fn(),
		insertAfter: vi.fn(),
		appendChild: vi.fn(),
		prependChild: vi.fn(),
	};
}

const none = { declared: new Set<string>(), head: "" };
const paragraph = (): MdastNode => ({ type: "paragraph", children: [] });
const unit = (node: MdastNode): DiffUnit => ({ kind: "node", node });
const classOf = (node: MdastNode) =>
	(node.data?.hProperties as { className?: string[] } | undefined)?.className;
const html = (value: string): MdastNode => ({ type: "html", value });
const link = (text: string): MdastNode => ({
	type: "paragraph",
	children: [{ type: "text", value: text }],
});

describe("applyBlockDiff", () => {
	it("marks a changed block added when its old version goes before it", () => {
		const ctx = context();
		const next = unit(paragraph());
		applyBlockDiff(
			{ type: "root" },
			{
				added: [next],
				removed: [{ nodes: [unit(paragraph())], before: next }],
				reworded: [],
			},
			none,
			ctx,
		);
		const [, inserted] = ctx.insertBefore.mock.calls[0] as [
			MdastNode,
			MdastNode[],
		];
		expect(inserted.map(classOf)).toEqual([["assist-diff-removed"]]);
		expect(ctx.setProperty).toHaveBeenCalledWith(expect.anything(), "data", {
			hProperties: { className: ["assist-diff-added"] },
		});
	});

	it("sets the added class in place when nothing is inserted beside it", () => {
		const ctx = context();
		const node = paragraph();
		applyBlockDiff(
			{ type: "root" },
			{ added: [unit(node)], removed: [], reworded: [] },
			none,
			ctx,
		);
		expect(ctx.setProperty).toHaveBeenCalledWith(node, "data", {
			hProperties: { className: ["assist-diff-added"] },
		});
		expect(ctx.replaceNode).not.toHaveBeenCalled();
	});

	it("marks a changed HTML element spanning blank lines on its own tag", () => {
		const first = '<div class="cards">\n<article class="other">';
		const open = '<article class="card">\n<h3>Phone</h3>';
		const oldRoot = {
			type: "root",
			children: [
				html(first),
				link("Other"),
				html(`</article>\n${open}\n</article>\n</div>`),
			],
		};
		const close = html("</article>\n</div>");
		const newLink = link("More");
		const newOpen = html(`</article>\n${open}`);
		const newRoot = {
			type: "root",
			children: [html(first), link("Other"), newOpen, newLink, close],
		};
		const ctx = context();
		applyBlockDiff(
			newRoot,
			diffBlocks(toDiffBlocks(oldRoot, ""), toDiffBlocks(newRoot, "")),
			none,
			ctx,
		);
		const replaced = new Map(
			ctx.replaceNode.mock.calls as [MdastNode, MdastNode[]][],
		);
		expect(replaced.get(newOpen)?.map((node) => node.value)).toEqual([
			"</article>",
			"\n",
			'<article class="card assist-diff-removed">',
			"\n<h3>Phone</h3>\n",
			"</article>",
			'<article class="card assist-diff-added">',
			"\n<h3>Phone</h3>",
		]);
		expect(replaced.has(newLink)).toBe(false);
		expect(replaced.has(close)).toBe(false);
	});

	describe("list items", () => {
		const text = (value: string): MdastNode => ({
			type: "paragraph",
			children: [{ type: "text", value }],
		});
		const list = (spread: boolean, ...children: MdastNode[]): MdastNode => ({
			type: "root",
			children: [
				{
					type: "list",
					spread,
					children: [{ type: "listItem", spread, children }],
				},
			],
		});
		const apply = (was: MdastNode, now: MdastNode) => {
			const ctx = context();
			const diff = diffBlocks(toDiffBlocks(was, ""), toDiffBlocks(now, ""));
			applyBlockDiff(now, diff, none, ctx);
			const item = now.children?.[0].children?.[0] as MdastNode;
			return { ctx, item, opening: item.children?.[0] };
		};
		const reworded = { hProperties: { className: ["assist-diff-reworded"] } };

		it("marks a tight item itself, as its text has no element of its own", () => {
			const { ctx, item, opening } = apply(
				list(false, text("Hidden after one hour")),
				list(false, text("Hidden after ten minutes")),
			);
			expect(ctx.setProperty).toHaveBeenCalledWith(item, "data", reworded);
			expect(ctx.setProperty).toHaveBeenCalledWith(
				opening,
				"children",
				expect.any(Array),
			);
			expect(ctx.setProperty).toHaveBeenCalledTimes(2);
		});

		it("marks the reworded paragraph of a loose item", () => {
			const { ctx, opening } = apply(
				list(true, text("Hidden after one hour"), text("Second")),
				list(true, text("Hidden after ten minutes"), text("Second")),
			);
			expect(ctx.setProperty).toHaveBeenCalledWith(opening, "data", reworded);
		});

		it("wraps a paragraph removed from an item so its mark is kept", () => {
			const { ctx, opening } = apply(
				list(true, text("Hidden after one hour"), text("Gone")),
				list(false, text("Hidden after one hour")),
			);
			expect(ctx.insertAfter).toHaveBeenCalledWith(opening, [
				html('<div class="assist-diff-removed">'),
				text("Gone"),
				html("</div>"),
			]);
		});
	});
});
