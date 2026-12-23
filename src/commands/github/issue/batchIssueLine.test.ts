import { describe, expect, it } from "vitest";
import { batchIssueLine } from "./batchIssueLine";
import type { ResolvedBatchIssue } from "./ResolvedBatchIssue";

function issue(body: string): ResolvedBatchIssue {
	return {
		title: "Test AC",
		body,
		parent: undefined,
		blockedBy: [],
		project: undefined,
		labels: [],
		assignees: [],
		resolved: undefined,
	};
}

describe("batchIssueLine", () => {
	it("indents a body past a two-digit marker so it stays in that item", () => {
		expect(batchIssueLine(issue("Check it"), 9, [])).toBe(
			"10. Test AC\n\n    Check it",
		);
	});
});
