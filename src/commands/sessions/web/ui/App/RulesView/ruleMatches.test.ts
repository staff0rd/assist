import { describe, expect, it } from "vitest";
import { ruleMatches } from "./ruleMatches";

const rule = {
	code: "R11",
	title: "Docs need explicit approval",
	text: "Change docs only when the user explicitly asks",
};

describe("ruleMatches", () => {
	it("matches every rule for a blank query", () => {
		expect(ruleMatches(rule, "  ")).toBe(true);
	});

	it("matches the code, title or text ignoring case", () => {
		expect(ruleMatches(rule, "r11")).toBe(true);
		expect(ruleMatches(rule, "APPROVAL")).toBe(true);
		expect(ruleMatches(rule, "user explicitly")).toBe(true);
	});

	it("matches a word anywhere inside a field", () => {
		expect(ruleMatches(rule, "plicit")).toBe(true);
	});

	it("rejects a query found in no field", () => {
		expect(ruleMatches(rule, "commit")).toBe(false);
	});

	it("handles rules without a code or title", () => {
		expect(ruleMatches({ text: "Use pnpm" }, "pnpm")).toBe(true);
		expect(ruleMatches({ text: "Use pnpm" }, "R1")).toBe(false);
	});
});
