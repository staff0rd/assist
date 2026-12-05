// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { registerHiddenBelow } from "./hiddenBelow";
import { distanceFromBottom } from "./readerScrollCollapses";
import { transcriptAtBottom } from "./transcriptAtBottom";

function scroller(scrollTop: number) {
	const el = document.createElement("div");
	Object.defineProperty(el, "scrollHeight", { value: 1000 });
	Object.defineProperty(el, "clientHeight", { value: 400 });
	el.scrollTop = scrollTop;
	return el;
}

describe("hiddenBelow", () => {
	it("adds a terminal's scrollback below the viewport to its distance from the bottom", () => {
		const el = scroller(600);
		expect(distanceFromBottom(el)).toBe(0);
		const unregister = registerHiddenBelow(el, () => 120);
		expect(distanceFromBottom(el)).toBe(120);
		expect(transcriptAtBottom(el, el)).toBe(false);
		unregister();
		expect(distanceFromBottom(el)).toBe(0);
	});

	it("treats a registered terminal with no scrollback below as at the bottom", () => {
		const el = scroller(600);
		registerHiddenBelow(el, () => 0);
		expect(transcriptAtBottom(el, el)).toBe(true);
	});
});
