// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { shopPageHtml } from "../fixtures/shopPageHtml";
import { buildElementTree } from "./buildElementTree";
import { createRefMap, type RefMap } from "./createRefMap";
import { findElements, MAX_FIND_MATCHES } from "./findElements";
import { formatFindMatches } from "./formatFindMatches";

let refs: RefMap;
const find = (query: string) =>
	formatFindMatches(findElements(document.body, refs, query), query);

describe("findElements", () => {
	beforeEach(() => {
		document.body.innerHTML = shopPageHtml;
		refs = createRefMap();
	});

	it("matches names case-insensitively and reuses the refs read handed out", () => {
		const { lines } = buildElementTree(document.body, refs);
		const buyRef = lines
			.join("\n")
			.match(/button "Add to cart" \[(ref_\d+)\]/)?.[1];
		expect(find("ADD TO")).toBe(`button "Add to cart" [${buyRef}]`);
	});

	it("matches roles, aria-labels and placeholders", () => {
		document.body.insertAdjacentHTML(
			"beforeend",
			'<input type="email" placeholder="you@example.com" aria-label="Email">',
		);
		expect(find("button").split("\n")).toEqual([
			'button "Go" [ref_1]',
			'button "Add to cart" [ref_2]',
			'button "Sold out" [ref_3] disabled',
		]);
		expect(find("note")).toBe('textbox "Note" [ref_4]');
		expect(find("example.com")).toMatch(/^textbox "Email" \[ref_5\]/);
	});

	it("matches text on the innermost element holding it, not every ancestor", () => {
		document.body.innerHTML =
			"<main><ul><li><span>Free delivery</span></li></ul></main>";
		expect(find("free")).toBe('listitem [ref_1] text="Free delivery"');
	});

	it("says when nothing matches and caps long result lists", () => {
		expect(find("checkout")).toBe('no elements match "checkout"');
		document.body.innerHTML = Array.from(
			{ length: MAX_FIND_MATCHES + 3 },
			(_, i) => `<button>Item ${i}</button>`,
		).join("");
		const lines = find("item").split("\n");
		expect(lines).toHaveLength(MAX_FIND_MATCHES + 1);
		expect(lines.at(-1)).toBe("… 3 more; narrow the query");
	});
});
