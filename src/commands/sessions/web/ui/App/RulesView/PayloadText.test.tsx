// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { AdvicePayload } from "../../../../../advise/AdvicePayload";
import { PayloadSectionNav } from "./PayloadSectionNav";
import { PayloadText } from "./PayloadText";

afterEach(cleanup);

const markdown = `${"a".repeat(30)}## Your rules\n${"b".repeat(20)}`;
const payload: AdvicePayload = {
	markdown,
	chars: markdown.length,
	limit: 50,
	previewChars: 20,
	sections: [
		{ title: "Intro", source: "shipped", scope: "i", start: 0, chars: 30 },
		{ title: "Your rules", source: "rules", scope: "r", start: 30, chars: 34 },
	],
	scopes: [],
};

describe("PayloadText", () => {
	it("renders the exact text with preview and limit markers", () => {
		render(<PayloadText payload={payload} />);
		const article = screen.getByRole("article", { name: "Composed payload" });
		const separators = screen.getAllByRole("separator");
		expect(separators.map((s) => s.getAttribute("aria-label"))).toEqual([
			expect.stringContaining("preview ends here"),
			expect.stringContaining("50-char limit"),
		]);
		const text = [...article.querySelectorAll(":scope > span")]
			.map((span) => span.textContent)
			.join("");
		expect(text).toBe(markdown);
		expect(document.getElementById("payload-section-1")?.textContent).toBe(
			`## Your rules\n${"b".repeat(6)}`,
		);
	});
});

describe("PayloadSectionNav", () => {
	it("lists sections by size with their source", () => {
		render(<PayloadSectionNav payload={payload} />);
		const nav = screen.getByRole("navigation", { name: "Sections by size" });
		const rows = [...nav.querySelectorAll("button")].map((b) =>
			b.getAttribute("aria-label"),
		);
		expect(rows).toEqual([
			"Your rules, Your rules, 34 chars",
			"Intro, Shipped by assist, 30 chars",
		]);
	});
});
