// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { ruleMarkdownHtml } from "./ruleMarkdownHtml";
import { rulePattern } from "./rulePattern";

const rendered = (text: string, filter = "") => {
	const root = document.createElement("div");
	root.innerHTML = ruleMarkdownHtml(text, rulePattern(filter));
	return root;
};
const texts = (root: Element, selector: string) =>
	[...root.querySelectorAll(selector)].map((el) => el.textContent);

describe("ruleMarkdownHtml", () => {
	it("renders paragraphs, lists, bold and code", () => {
		const root = rendered("Intro.\n\n- **Open** — run `firefox`\n- Next");
		expect(texts(root, "p")).toEqual(["Intro."]);
		expect(texts(root, "li")).toEqual(["Open — run firefox", "Next"]);
		expect(texts(root, "strong")).toEqual(["Open"]);
		expect(texts(root, "code")).toEqual(["firefox"]);
	});

	it("marks filter matches inside formatting without breaking it", () => {
		const root = rendered("Use **Firefox** or `firefox -P`", "firefox");
		expect(texts(root, "strong mark, code mark")).toEqual([
			"Firefox",
			"firefox",
		]);
	});

	it("shows raw HTML and placeholders as text", () => {
		const root = rendered("Pass <name>, never <img src=x onerror=alert(1)>");
		expect(root.textContent).toContain("Pass <name>");
		expect(root.querySelector("img")).toBeNull();
	});

	it("opens web links in a new tab and leaves other links as text", () => {
		const root = rendered(
			"[a](https://x.dev) [b](docs/b.md) [c](javascript:x)",
		);
		expect(
			[...root.querySelectorAll("a")].map((a) => [
				a.getAttribute("href"),
				a.getAttribute("target"),
			]),
		).toEqual([
			["https://x.dev", "_blank"],
			[null, null],
			[null, null],
		]);
	});
});
