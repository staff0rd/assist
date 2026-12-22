import { afterEach, describe, expect, it } from "vitest";
import {
	forgetPanel,
	isPanelBuried,
	markBuried,
	raisePanel,
	stampPanel,
} from "./raisePanel";

afterEach(() => {
	forgetPanel("a");
	forgetPanel("b");
});

describe("raisePanel", () => {
	it("puts a panel back on top only for a token it hasn't seen", () => {
		stampPanel("a", "old");
		const b = stampPanel("b", "");
		expect(stampPanel("a", "new")).toBeGreaterThan(b);
		const b2 = stampPanel("b", "");
		expect(stampPanel("a", "old")).toBeLessThan(stampPanel("b", "x"));
		expect(b2).toBe(b);
	});

	it("raises only a buried panel", () => {
		const a = stampPanel("a", "");
		const b = stampPanel("b", "");
		raisePanel("a");
		expect(stampPanel("a", "")).toBe(a);

		markBuried("a", true);
		expect(isPanelBuried("a")).toBe(true);
		raisePanel("a");
		expect(stampPanel("a", "")).toBeGreaterThan(b);
	});

	it("starts a forgotten panel afresh", () => {
		stampPanel("a", "t");
		markBuried("a", true);
		forgetPanel("a");
		expect(isPanelBuried("a")).toBe(false);
	});
});
