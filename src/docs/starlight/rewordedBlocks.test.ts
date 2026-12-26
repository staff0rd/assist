import { describe, expect, it, vi } from "vitest";
import { applyBlockDiff } from "./applyBlockDiff";
import { diffBlocks } from "./diffBlocks";
import { rowMark } from "./rowMark";
import { type MdastNode, toDiffBlocks } from "./toDiffBlocks";

function apply(was: MdastNode[], now: MdastNode[]) {
	const ctx = {
		source: "",
		setProperty: vi.fn(),
		replaceNode: vi.fn(),
		insertBefore: vi.fn(),
		insertAfter: vi.fn(),
		appendChild: vi.fn(),
		prependChild: vi.fn(),
	};
	const root = { type: "root", children: now };
	const diff = diffBlocks(
		toDiffBlocks({ type: "root", children: was }, ""),
		toDiffBlocks(root, ""),
	);
	applyBlockDiff(root, diff, { declared: new Set(), head: "" }, ctx);
	return ctx;
}

describe("table rows", () => {
	const cell = (value: string): MdastNode => ({
		type: "tableCell",
		children: [{ type: "text", value }],
	});
	const table = (...rows: string[][]): MdastNode => ({
		type: "table",
		children: rows.map((cells) => ({
			type: "tableRow",
			children: cells.map(cell),
		})),
	});
	const head = ["Setting", "What it does"];
	const rowOf = (node: MdastNode, index: number) =>
		node.children?.[index] as MdastNode;

	it("marks the row and only the cells whose words changed", () => {
		const now = table(head, ["Hide whitespace", "Leaves out moved tabs"]);
		const ctx = apply(
			[table(head, ["Hide whitespace", "Leaves out moved spaces"])],
			[now],
		);
		const [name, note] = rowOf(now, 1).children ?? [];
		expect(ctx.setProperty.mock.calls).toEqual([
			[note, "children", expect.any(Array)],
		]);
		expect(ctx.prependChild.mock.calls).toEqual([
			[name, [rowMark("assist-diff-reworded")]],
		]);
	});

	it("keeps rows whole when the number of columns differs", () => {
		const now = table([...head, "Default"], ["Hide whitespace", "Tabs", "off"]);
		const ctx = apply([table(head, ["Hide whitespace", "Tabs"])], [now]);
		expect(ctx.setProperty).not.toHaveBeenCalled();
		expect(ctx.prependChild.mock.calls.map(([, mark]) => mark)).toEqual([
			[rowMark("assist-diff-added")],
			[rowMark("assist-diff-added")],
		]);
		const [target, removed] = ctx.insertAfter.mock.calls[0];
		expect(target).toBe(rowOf(now, 0));
		expect(
			removed.map((row: MdastNode) => row.children?.[0].children?.[0]),
		).toEqual([rowMark("assist-diff-removed"), rowMark("assist-diff-removed")]);
		expect(ctx.insertBefore).not.toHaveBeenCalled();
	});
});

describe("HTML cards", () => {
	const card = (text: string, href = "a/", className = "card"): MdastNode => ({
		type: "html",
		value: `<article class="${className}">\n<p>${text}</p>\n<a href="${href}">More</a>\n</article>`,
	});
	const render = (was: MdastNode, now: MdastNode) =>
		(apply([was], [now]).replaceNode.mock.calls[0][1] as MdastNode[])
			.map((node) => node.value)
			.join("");
	const text = "Read diffs away from your desk";

	it("marks changed words inside one card", () => {
		expect(render(card(text), card("Read changes away from your desk"))).toBe(
			'<article class="card assist-diff-reworded">\n<p>Read <del class="assist-diff-del">diffs</del><ins class="assist-diff-ins">changes</ins> away from your desk</p>\n<a href="a/">More</a>\n</article>',
		);
	});

	it("marks only the link when nothing but its target changed", () => {
		expect(render(card(text), card(text, "b/"))).toBe(
			`<article class="card assist-diff-reworded">\n<p>${text}</p>\n<del class="assist-diff-del"><a href="a/">More</a></del><ins class="assist-diff-ins"><a href="b/">More</a></ins>\n</article>`,
		);
	});

	it.each([
		["an attribute changed", card(text, "a/", "card wide")],
		["its text was rewritten", card("Something else entirely")],
	])("shows the whole old and new card when %s", (_, now) => {
		const html = render(card(text), now);
		expect(html.match(/<article/g)).toHaveLength(2);
		expect(html).toContain('class="card assist-diff-removed"');
		expect(html).toContain('assist-diff-added"');
		expect(html).not.toMatch(/<(ins|del)/);
	});
});
