// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { buildElementTree } from "./buildElementTree";
import { formatElementTree } from "./formatElementTree";
import { MAX_TREE_LINES } from "./pushTreeLine";
import { createRefMap } from "./createRefMap";

const tree = (interactive = false) =>
	formatElementTree(
		buildElementTree(document.body, createRefMap(), { interactive }),
		interactive,
	);

describe("buildElementTree", () => {
	beforeEach(() => {
		document.body.innerHTML = `
			<nav aria-label="Main"><a href="/cart">Cart <img src="c.png" alt="3 items"></a></nav>
			<h2>Results</h2>
			<p>Showing   page 1</p>
			<label for="q">Search</label>
			<input id="q" value="usb cable">
			<label><input type="checkbox" checked> Prime</label>
			<input type="password" value="secret" placeholder="Password">
			<select aria-label="Sort"><option>Featured</option><option selected>Price</option></select>
			<button disabled>Buy now</button>
			<div hidden><button>Hidden</button></div>
			<div style="display: none"><a href="/x">Gone</a></div>
			<script>const x = 1;</script>`;
	});

	it("lists each element's role, name, ref and state, indented under its parent", () => {
		expect(tree().split("\n")).toEqual([
			'navigation "Main" [ref_1]',
			'  link "Cart 3 items" [ref_2] href="/cart"',
			'    img "3 items" [ref_3]',
			'heading "Results" [ref_4] level=2',
			'text "Showing page 1"',
			'text "Search"',
			'textbox "Search" [ref_5] value="usb cable"',
			'checkbox "Prime" [ref_6] checked',
			'text "Prime"',
			'textbox "Password" [ref_7] value="••••"',
			'combobox "Sort" [ref_8] value="Price"',
			'  option "Featured" [ref_9]',
			'  option "Price" [ref_10] selected',
			'button "Buy now" [ref_11] disabled',
		]);
	});

	it("limits --interactive to controls, flat", () => {
		expect(tree(true).split("\n")).toEqual([
			'link "Cart 3 items" [ref_1] href="/cart"',
			'textbox "Search" [ref_2] value="usb cable"',
			'checkbox "Prime" [ref_3] checked',
			'textbox "Password" [ref_4] value="••••"',
			'combobox "Sort" [ref_5] value="Price"',
			'option "Featured" [ref_6]',
			'option "Price" [ref_7] selected',
			'button "Buy now" [ref_8] disabled',
		]);
	});

	it("keeps an element's ref across reads and resolves it back to the element", () => {
		const refs = createRefMap();
		buildElementTree(document.body, refs);
		const again = buildElementTree(document.body, refs, { interactive: true });
		expect(again.lines[0]).toBe('link "Cart 3 items" [ref_2] href="/cart"');
		expect(refs.element("ref_2")).toBe(document.querySelector("a"));
		document.querySelector("a")?.remove();
		expect(refs.element("ref_2")).toBeUndefined();
	});

	it("treats explicit roles, presentation and focusable elements", () => {
		document.body.innerHTML = `
			<div role="button" aria-expanded="false">Menu</div>
			<ul role="presentation"><li role="none"><span tabindex="0">Go</span></li></ul>`;
		expect(tree().split("\n")).toEqual([
			'button "Menu" [ref_1] collapsed',
			'focusable "Go" [ref_2]',
		]);
	});

	it("stops at the line cap and says so", () => {
		document.body.innerHTML = "<button>b</button>".repeat(MAX_TREE_LINES + 5);
		const lines = tree().split("\n");
		expect(lines).toHaveLength(MAX_TREE_LINES + 1);
		expect(lines.at(-1)).toMatch(/^… stopped at 2000 lines/);
	});

	it("says when a page has nothing to list", () => {
		document.body.innerHTML = "<p>just text</p>";
		expect(tree(true)).toBe("no interactive elements");
	});
});
