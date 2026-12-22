import { describe, expect, it } from "vitest";
import { assistConfigSchema } from "../../shared/types";
import type { AdviceContext } from "./AdviceContext";
import { composeAdvice } from "./composeAdvice";
import { composeAdviceSections } from "./composeAdviceSections";

function contextWith(raw: Record<string, unknown>): AdviceContext {
	return {
		config: assistConfigSchema.parse(raw),
		rootDir: "/repo",
		sharedRules: [],
		assistSession: true,
		previewAnswerWait: true,
		deferredPreview: false,
		sdkSession: false,
	};
}

const context = contextWith({
	advice: {
		extra: "Deploy from main only.",
		rules: [{ title: "Links", text: "Give URLs." }],
	},
});

describe("composeAdviceSections", () => {
	it("returns the same markdown composeAdvice emits", () => {
		expect(composeAdviceSections(context).markdown).toBe(
			composeAdvice(context),
		);
	});

	it("tags shipped fragments and the user's advice by source", () => {
		const { sections } = composeAdviceSections(context);

		expect(sections.at(-2)).toEqual({
			title: "Repo notes",
			source: "rules",
			scope: "advice.extra",
			text: "## Repo notes\n\nDeploy from main only.",
		});
		expect(sections.at(-1)).toEqual({
			title: "Your rules",
			source: "rules",
			scope: "advice.rules",
			text: "## Your rules\n\n- **Links** — Give URLs.",
		});
		expect(
			sections.slice(0, -2).every(({ source }) => source === "shipped"),
		).toBe(true);
	});

	it("places every section's text verbatim in the markdown", () => {
		const { markdown, sections } = composeAdviceSections(context);

		for (const { text } of sections) expect(markdown).toContain(text);
	});
});
