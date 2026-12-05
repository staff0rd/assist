// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { transcriptAtBottom } from "./transcriptAtBottom";

function box(
	parent: Element,
	overflowY: string,
	size?: { scrollHeight: number; clientHeight: number; scrollTop: number },
) {
	const el = document.createElement("div");
	el.style.overflowY = overflowY;
	if (size)
		for (const [key, value] of Object.entries(size))
			Object.defineProperty(el, key, { value, configurable: true });
	parent.appendChild(el);
	return el;
}

afterEach(() => {
	document.body.innerHTML = "";
});

describe("transcriptAtBottom", () => {
	it("is at the bottom when the transcript fits without scrolling", () => {
		const root = box(document.body, "visible");
		const pane = box(root, "auto", {
			scrollHeight: 300,
			clientHeight: 600,
			scrollTop: 0,
		});
		const line = box(pane, "visible");
		expect(transcriptAtBottom(line, root)).toBe(true);
	});

	it("prefers an overflowing outer scroller over a fitting inner one", () => {
		const root = box(document.body, "visible");
		const pane = box(root, "auto", {
			scrollHeight: 2000,
			clientHeight: 600,
			scrollTop: 400,
		});
		const code = box(pane, "auto", {
			scrollHeight: 100,
			clientHeight: 100,
			scrollTop: 0,
		});
		expect(transcriptAtBottom(code, root)).toBe(false);
	});

	it("is not at the bottom outside any scroller", () => {
		const root = box(document.body, "visible");
		const composer = box(root, "visible");
		expect(transcriptAtBottom(composer, root)).toBe(false);
	});
});
