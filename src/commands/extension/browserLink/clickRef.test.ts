// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { answerBadge } from "./answerBadge";
import { clickRef } from "./clickRef";
import { createRefMap, type RefMap } from "./createRefMap";
import { concealScanBadge } from "./scanBadge/concealScanBadge";
import { SCAN_BADGE_TAG } from "./scanBadge/buildScanBadge";
import { showScanBadge } from "./scanBadge/showScanBadge";

const BOX = { left: 100, top: 200, width: 80, height: 40 };

let refs: RefMap;
let release: () => void;
let button: HTMLButtonElement;
let clicked: ReturnType<typeof vi.fn<() => void>>;
let attachShadow: ReturnType<typeof vi.spyOn>;

function box(rect: Partial<typeof BOX> = {}): void {
	button.getBoundingClientRect = () => ({ ...BOX, ...rect }) as DOMRect;
}

function inShade(selector: string): HTMLElement[] {
	const root = attachShadow.mock.results.at(-1)?.value as ShadowRoot;
	return [...root.querySelectorAll<HTMLElement>(selector)];
}

const mouse = () => inShade(".mouse")[0];
const stage = () => inShade(".stage")[0].className;

function click(): Promise<void> {
	return clickRef(refs, refs.refFor(button));
}

describe("clickRef", () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
		attachShadow = vi.spyOn(Element.prototype, "attachShadow");
		delete (globalThis as Record<string, unknown>).__assistScanBadge;
		document.querySelector(SCAN_BADGE_TAG)?.remove();
		document.body.innerHTML = "<button>Pay</button>";
		button = document.querySelector("button") as HTMLButtonElement;
		clicked = vi.fn<() => void>();
		button.addEventListener("click", clicked);
		refs = createRefMap();
		box();
		release = showScanBadge({ doing: "Paying", acting: true });
	});
	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	it("scrolls at once, glides from the centre, presses, then clicks", async () => {
		const scroll = vi.fn();
		button.scrollIntoView = scroll;
		const done = click();
		expect(scroll).toHaveBeenCalledWith(
			expect.objectContaining({ block: "center", behavior: "instant" }),
		);
		expect(mouse().classList).toContain("shown");
		expect(mouse().style.transform).toBe("translate(512px, 384px) scale(1)");
		await vi.advanceTimersByTimeAsync(400);
		expect(inShade(".ripple")).toHaveLength(0);
		await vi.advanceTimersByTimeAsync(100);
		expect(mouse().style.transform).toBe("translate(140px, 220px) scale(0.8)");
		expect(inShade(".ripple")).toHaveLength(2);
		expect(clicked).not.toHaveBeenCalled();
		await vi.advanceTimersByTimeAsync(150);
		await done;
		expect(clicked).toHaveBeenCalledOnce();
		expect(mouse().style.transform).toBe("translate(140px, 220px) scale(1)");
		await vi.advanceTimersByTimeAsync(1_000);
		expect(inShade(".ripple")).toHaveLength(0);
	});

	it("starts the next glide where the last one ended, even after the shade has gone", async () => {
		const first = click();
		await vi.advanceTimersByTimeAsync(700);
		await first;
		release();
		await vi.advanceTimersByTimeAsync(5_000);
		expect(document.querySelector(SCAN_BADGE_TAG)).toBeNull();
		showScanBadge({ acting: true });
		expect(mouse().classList).not.toContain("shown");
		box({ left: 500 });
		void click();
		expect(mouse().style.transform).toBe("translate(140px, 220px) scale(1)");
		await vi.advanceTimersByTimeAsync(700);
	});

	it("does not glide under reduced motion, and shows one still ring", async () => {
		vi.stubGlobal("matchMedia", () => ({ matches: true }));
		const done = click();
		expect(mouse().style.transform).toBe("translate(140px, 220px) scale(1)");
		expect(inShade(".ripple").map((ring) => ring.className)).toEqual([
			"ripple still",
		]);
		await vi.advanceTimersByTimeAsync(150);
		await done;
		expect(clicked).toHaveBeenCalledOnce();
	});

	it("clicks at once in a background tab", async () => {
		vi.spyOn(document, "hidden", "get").mockReturnValue(true);
		await click();
		expect(clicked).toHaveBeenCalledOnce();
	});

	it("clicks within a second when no animation frame runs", async () => {
		vi.stubGlobal("requestAnimationFrame", () => 1);
		const done = click();
		await vi.advanceTimersByTimeAsync(700);
		expect(clicked).not.toHaveBeenCalled();
		await vi.advanceTimersByTimeAsync(300);
		await done;
		expect(clicked).toHaveBeenCalledOnce();
	});

	it.each<[string, () => void]>([
		["has no box", () => box({ width: 0, height: 0 })],
		["is shrunk to 1px", () => box({ width: 1, height: 1 })],
		["is invisible", () => (button.style.visibility = "hidden")],
		["is off screen", () => box({ left: -9_999 })],
	])("clicks at once with no mouse when the target %s", async (_how, hide) => {
		hide();
		await click();
		expect(clicked).toHaveBeenCalledOnce();
		expect(mouse().classList).not.toContain("shown");
	});

	it("still clicks when the mouse cannot be drawn", async () => {
		vi.stubGlobal("matchMedia", () => {
			throw new Error("no media queries");
		});
		await click();
		expect(clicked).toHaveBeenCalledOnce();
	});

	it("fails stale and disabled refs before moving the mouse", async () => {
		button.disabled = true;
		await expect(click()).rejects.toThrow(/is disabled/);
		button.remove();
		await expect(click()).rejects.toThrow(/is not on the page any more/);
		expect(mouse().classList).not.toContain("shown");
	});

	it.each<[RegExp, () => void]>([
		[/is not on the page any more/, () => button.remove()],
		[/is disabled/, () => (button.disabled = true)],
	])("fails with %s when that happens during the glide", async (error, act) => {
		const failed = expect(click()).rejects.toThrow(error);
		await vi.advanceTimersByTimeAsync(200);
		act();
		await vi.advanceTimersByTimeAsync(600);
		await failed;
		expect(clicked).not.toHaveBeenCalled();
	});

	it.each([
		["bottom", 200],
		["top", 700],
	])(
		"moves the logo to the %s edge, and back on a non-action",
		async (edge, top) => {
			box({ top });
			void click();
			expect(stage()).toBe(`stage aside ${edge}`);
			await vi.advanceTimersByTimeAsync(700);
			await answerBadge("act", "Paying again");
			expect(stage()).toBe(`stage aside ${edge}`);
			await answerBadge("show", "Reading");
			expect(stage()).toBe("stage");
			expect(mouse().classList).toContain("shown");
		},
	);

	it("hides the mouse with the shade in screenshots, and lets clicks through", async () => {
		void click();
		concealScanBadge(true);
		const host = document.querySelector<HTMLElement>(SCAN_BADGE_TAG);
		expect(host?.style.display).toBe("none");
		expect(host?.style.pointerEvents).toBe("none");
		expect(mouse().getRootNode()).toHaveProperty("host", host);
		await vi.advanceTimersByTimeAsync(700);
	});
});
