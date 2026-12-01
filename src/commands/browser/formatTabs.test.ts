import { describe, expect, it } from "vitest";
import { formatTabs } from "./formatTabs";

describe("formatTabs", () => {
	it("prints one line per tab, starring each window's active tab", () => {
		expect(
			formatTabs([
				{ id: 3, active: true, windowId: 1, url: "https://a.com/", title: "A" },
				{ id: 9, active: false, windowId: 1, url: "https://b.com/" },
				{ id: 12, active: false },
			]),
		).toBe(
			[
				'3* window=1 https://a.com/ "A"',
				"9 window=1 https://b.com/",
				"12 (no url)",
			].join("\n"),
		);
	});

	it("says when no tabs are open", () => {
		expect(formatTabs([])).toBe("no open tabs");
	});
});
