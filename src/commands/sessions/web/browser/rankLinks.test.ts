import { describe, expect, it } from "vitest";
import { rankLinks } from "./rankLinks";

const release = {
	browser: { id: "ab12cd", name: "Firefox 146.0" },
	activeAt: 0,
	openedAt: 2,
};
const dev = {
	browser: { id: "9f8e7d", name: "Firefox 147.0b5" },
	activeAt: 5,
	openedAt: 1,
};

describe("rankLinks", () => {
	it("puts the most recently used browser first, then the newest link", () => {
		expect(rankLinks([release, dev])).toEqual([dev, release]);
		expect(rankLinks([{ ...dev, activeAt: 0 }, release])[0]).toBe(release);
	});

	it("picks the browser whose id or name matches the choice", () => {
		expect(rankLinks([release, dev], "AB12CD")).toEqual([release]);
		expect(rankLinks([release, dev], "147.0")).toEqual([dev]);
	});

	it("refuses a choice that matches more than one browser", () => {
		expect(() => rankLinks([release, dev], "firefox")).toThrow(
			/more than one connected browser matches "firefox"/,
		);
	});
});
