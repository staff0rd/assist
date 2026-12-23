import { describe, expect, it } from "vitest";
import { assistConfigSchema } from "../../shared/types";
import { explainAdvice } from "./explainAdvice";
import { loadAdviceFragments } from "./loadAdviceFragments";

const fragments = loadAdviceFragments();

function explainLines(raw: Record<string, unknown>): string[] {
	return explainAdvice(
		{
			config: assistConfigSchema.parse(raw),
			rootDir: "/repo",
			sharedRules: [],
			assistSession: false,
			previewAnswerWait: true,
			deferredPreview: false,
			sdkSession: false,
		},
		fragments,
	).split("\n");
}

const lines = explainLines({});

describe("explainAdvice", () => {
	it("lists every shipped fragment once", () => {
		expect(lines).toHaveLength(fragments.length);
		for (const fragment of fragments)
			expect(lines.some((line) => line.includes(fragment.name))).toBe(true);
	});

	it("marks an always-on fragment included and gives the reason", () => {
		const line = lines.find((entry) => entry.includes("markdown")) ?? "";

		expect(line).toContain("✓");
		expect(line).toContain("always included");
	});

	it("marks an unmet fragment excluded and gives the reason", () => {
		const line = lines.find((entry) => entry.includes("jira-context")) ?? "";

		expect(line).toContain("✗");
		expect(line).toContain("jira is not configured");
	});

	it("explains why the assist browser fragment is in or out", () => {
		const lineFor = (raw: Record<string, unknown>) =>
			explainLines(raw).find((entry) => entry.includes("assist-browser")) ?? "";

		expect(lineFor({})).toContain("harness.claudeSdkChrome is not true");
		expect(lineFor({ harness: { claudeSdkChrome: true } })).toMatch(
			/✗.*harness\.claudeSdkChrome is true/,
		);
	});
});
