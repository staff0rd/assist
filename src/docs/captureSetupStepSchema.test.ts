import { describe, expect, it } from "vitest";
import { captureSetupStepSchema } from "./captureSetupStepSchema";

describe("captureSetupStepSchema connectMobile", () => {
	const parses = (connectMobile: unknown) =>
		captureSetupStepSchema.safeParse({ connectMobile }).success;

	it("accepts a tailnet url and node name", () => {
		expect(
			parses({ url: "https://mac.tail1234.ts.net:3100", name: "mac" }),
		).toBe(true);
	});

	it("rejects a missing or non-url url, an empty name, or extra keys", () => {
		expect(parses({ name: "mac" })).toBe(false);
		expect(parses({ url: "mac.tail1234.ts.net", name: "mac" })).toBe(false);
		expect(parses({ url: "https://mac.tail1234.ts.net:3100", name: "" })).toBe(
			false,
		);
		expect(
			parses({
				url: "https://mac.tail1234.ts.net:3100",
				name: "mac",
				ok: false,
			}),
		).toBe(false);
	});
});

describe("captureSetupStepSchema issue and refine previews", () => {
	const parses = (step: unknown) =>
		captureSetupStepSchema.safeParse(step).success;
	const story = {
		number: 14,
		repo: "staff0rd/sandbox",
		title: "Export orders as CSV",
		criteria: ["The orders page has an Export button"],
		openedBody: "## Acceptance criteria\n\n1. Export orders\n",
	};

	it("accepts an issue preview with an empty body and metadata", () => {
		expect(
			parses({
				issue: {
					session: "Draft the export",
					title: "Export orders",
					body: "",
					metadata: [{ label: "Type", value: "Task" }],
				},
			}),
		).toBe(true);
	});

	it("accepts a refine preview with an epic and flagged stories", () => {
		expect(
			parses({
				refine: {
					session: "Refine the epic",
					epic: { repo: "staff0rd/sandbox", number: 12 },
					stories: [
						{
							...story,
							flags: [
								{
									criterion: 1,
									reason: "Not testable",
									fixes: [{ label: "Rewrite", criteria: ["A CSV downloads"] }],
								},
							],
						},
					],
				},
			}),
		).toBe(true);
	});

	it("rejects a refine story without its opened body or with an invalid repo", () => {
		const { openedBody: _, ...withoutBody } = story;
		expect(parses({ refine: { session: "s", stories: [withoutBody] } })).toBe(
			false,
		);
		expect(
			parses({
				refine: { session: "s", stories: [{ ...story, repo: "sandbox" }] },
			}),
		).toBe(false);
	});
});
