import { describe, expect, it } from "vitest";
import { estimateTokens, formatBudget } from "./formatBudget";

describe("estimateTokens", () => {
	it("counts bytes over four, rounded up", () => {
		expect(estimateTokens("abcde")).toBe(2);
	});
});

describe("formatBudget", () => {
	const sizes = [
		{ path: "CLAUDE.md", tokens: 100 },
		{ path: "docs/context.md", tokens: 400 },
		{ path: "docs/strategy.md", tokens: 50 },
		{ path: "docs/journal.md", tokens: 200 },
	];

	it("lists each file and the total without an alert when within budget", () => {
		const output = formatBudget(sizes, 1000);
		expect(output).toContain("- CLAUDE.md: 100");
		expect(output).toContain("- total: 750 of 1000 budget");
		expect(output).not.toContain("alert");
	});

	it("names the largest files when over budget", () => {
		expect(formatBudget(sizes, 500)).toContain(
			"alert context-over-budget: 750 tokens is over the 500 budget; largest: docs/context.md (400), docs/journal.md (200), CLAUDE.md (100)",
		);
	});
});
