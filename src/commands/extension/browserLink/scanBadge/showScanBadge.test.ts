// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { showRunApproval } from "../showRunApproval";
import { SCAN_BADGE_TAG, buildScanBadge } from "./buildScanBadge";
import { concealScanBadge } from "./concealScanBadge";
import { drawScanBadgeIcon } from "./drawScanBadgeIcon";
import { STILL_FRAME } from "./scanBadgeMotion";
import { showScanBadge } from "./showScanBadge";

function shade(): HTMLElement {
	const host = document.querySelector<HTMLElement>(SCAN_BADGE_TAG);
	if (!host) throw new Error("shade not shown");
	return host;
}

describe("showScanBadge", () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
	});
	afterEach(() => {
		vi.runOnlyPendingTimers();
		vi.useRealTimers();
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
		document.querySelector("[data-assist-run-approval]")?.remove();
	});

	it("covers the viewport with the slate tint and lets clicks through", () => {
		showScanBadge()();
		const { style } = shade();
		expect(style.position).toBe("fixed");
		expect([style.left, style.top, style.right, style.bottom]).toEqual(
			Array(4).fill("0px"),
		);
		expect(style.background).toMatch(/rgba\(14, 17, 22, 0\.3(5|49)\d*\)/);
		expect(style.pointerEvents).toBe("none");
		expect(style.getPropertyPriority("pointer-events")).toBe("important");
	});

	it("stacks below the run approval panel, outside the page body", () => {
		showScanBadge()();
		const attachShadow = vi.spyOn(Element.prototype, "attachShadow");
		void showRunApproval("return 1;", 1_000);
		const [{ value: root }] = attachShadow.mock.results as {
			value: ShadowRoot;
		}[];
		const panel = document.querySelector("[data-assist-run-approval]");
		const css = root.querySelector("style")?.textContent ?? "";
		const panelZ = Number(/z-index: (\d+)/.exec(css)?.[1]);
		expect(Number(shade().style.zIndex)).toBeLessThan(panelZ);
		expect(panel?.parentElement).toBe(document.documentElement);
	});

	it("fades in over 0.2s, lingers 4s, then fades out over 0.6s", () => {
		showScanBadge()();
		expect(shade().style.opacity).toBe("1");
		expect(shade().style.transition).toContain("200ms");
		vi.advanceTimersByTime(3_999);
		expect(shade().style.opacity).toBe("1");
		vi.advanceTimersByTime(1);
		expect(shade().style.opacity).toBe("0");
		expect(shade().style.transition).toContain("600ms");
		vi.advanceTimersByTime(600);
		expect(document.querySelector(SCAN_BADGE_TAG)).toBeNull();
	});

	it("skips the fade-in in a background tab but still fades out", () => {
		const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
		showScanBadge()();
		expect(shade().style.opacity).toBe("1");
		expect(shade().style.transition).toBe("none");
		hidden.mockReturnValue(false);
		vi.advanceTimersByTime(4_000);
		expect(shade().style.opacity).toBe("0");
		expect(shade().style.transition).toContain("600ms");
	});

	it("draws the logo without waiting for an animation frame", () => {
		vi.spyOn(globalThis, "requestAnimationFrame").mockReturnValue(1);
		showScanBadge()();
		expect(HTMLCanvasElement.prototype.getContext).toHaveBeenCalled();
	});

	it("hides the whole shade while concealed", () => {
		showScanBadge()();
		concealScanBadge(true);
		expect(shade().style.display).toBe("none");
		expect(shade().style.getPropertyPriority("display")).toBe("important");
		concealScanBadge(false);
		expect(shade().style.display).toBe("block");
	});

	it("keeps the logo still under reduced motion", () => {
		vi.stubGlobal("matchMedia", () => ({ matches: true }));
		const frame = vi.spyOn(globalThis, "requestAnimationFrame");
		showScanBadge()();
		expect(shade().style.opacity).toBe("1");
		expect(frame).not.toHaveBeenCalled();
	});

	it("draws the logo canvas at 96px times the device pixel ratio", () => {
		vi.stubGlobal("devicePixelRatio", 2);
		const ctx = new Proxy({} as Record<string, unknown>, {
			get: (target, key: string) =>
				(target[key] ??= vi.fn(() => ({ addColorStop: vi.fn() }))),
		});
		vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(
			ctx as unknown as ReturnType<HTMLCanvasElement["getContext"]>,
		);
		const { canvas } = buildScanBadge();
		drawScanBadgeIcon(canvas, STILL_FRAME);
		expect([canvas.width, canvas.height]).toEqual([192, 192]);
		const [scale] = vi.mocked(ctx.setTransform as () => void).mock
			.calls[0] as unknown as number[];
		expect(scale).toBeCloseTo(192 / 34);
	});
});
