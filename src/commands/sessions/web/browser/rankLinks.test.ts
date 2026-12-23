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
});
