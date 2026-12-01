import { describe, expect, it } from "vitest";
import { formatRefineOutcome } from "./formatRefineOutcome";
import type { RefineOutcomeStory } from "./RefinePreview";

const repo = "acme/widgets";

function format(stories: RefineOutcomeStory[]) {
	return formatRefineOutcome(JSON.stringify(stories));
}

describe("formatRefineOutcome", () => {
	it("says only that the pane was closed when Close sent no stories", () => {
		expect(formatRefineOutcome(undefined)).toBe("The refine pane was closed.");
	});

	it("omits stories with no change and no Needs work", () => {
		expect(
			format([
				{ number: 1, repo, pushed: false, verdicts: ["ok", null] },
				{ number: 2, repo, pushed: false, verdicts: [] },
			]),
		).toBe(
			"The refine pane was closed with Done; no story was changed or needs work.",
		);
	});

	it("lists changed and Needs work stories with only Needs work criteria", () => {
		expect(
			format([
				{ number: 1, repo, pushed: false, verdicts: ["ok", "ok"] },
				{ number: 2, repo, pushed: true, verdicts: ["ok", null] },
				{ number: 3, repo, pushed: false, verdicts: ["work", "ok", "work"] },
				{ number: 4, repo, state: "to-close", pushed: false, verdicts: [] },
				{
					number: 0,
					repo,
					title: "Export",
					state: "new",
					pushed: false,
					verdicts: ["work"],
				},
			]),
		).toBe(
			[
				"The refine pane was closed with Done. Changed or needs work:",
				"- acme/widgets#2: pushed",
				"- acme/widgets#3: needs work 1, 3",
				"- acme/widgets#4: marked to close, still open",
				'- new story "Export": new, not created; needs work 1',
			].join("\n"),
		);
	});
});
