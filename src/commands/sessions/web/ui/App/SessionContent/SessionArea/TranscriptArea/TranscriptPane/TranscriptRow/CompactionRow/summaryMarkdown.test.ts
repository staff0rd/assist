import { describe, expect, it } from "vitest";
import { renderTranscriptMarkdown } from "../TextRow/renderTranscriptMarkdown";
import { summaryMarkdown } from "./summaryMarkdown";

const html = (text: string) => renderTranscriptMarkdown(summaryMarkdown(text));

describe("summaryMarkdown", () => {
	it("renders each numbered section as a heading above its body", () => {
		const out = html(
			"Summary:\n1. Primary Request and Intent:\n   Fix the search.\n\n2. Pending Tasks:\n   - Run **verify**\n   - Commit",
		);

		expect(out).toContain("<h4>1. Primary Request and Intent</h4>");
		expect(out).toMatch(/<p>\s*Fix the search\.<\/p>/);
		expect(out).toContain("<h4>2. Pending Tasks</h4>");
		expect(out).toContain("<li>Run <strong>verify</strong></li>");
	});

	it("leaves an ordinary numbered list alone", () => {
		const list = "1. one\n2. two";

		expect(summaryMarkdown(list)).toBe(list);
	});
});
