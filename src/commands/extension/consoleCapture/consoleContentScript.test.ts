// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { BROWSER_BADGE_TYPE, BROWSER_PROBE_TYPE } from "../browserLink/types";
import { SCAN_BADGE_TAG } from "../browserLink/scanBadge/buildScanBadge";
import { consoleContentScript } from "./consoleContentScript";

describe("consoleContentScript", () => {
	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	it("draws the overlay as the page starts to load, and leaves probes to the page script", async () => {
		vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
		const addListener = vi.fn();
		vi.stubGlobal("browser", { runtime: { onMessage: { addListener } } });
		consoleContentScript();
		const listener = addListener.mock.calls[0][0];
		expect(listener({ type: BROWSER_PROBE_TYPE, op: "read" })).toBeUndefined();
		expect(document.querySelector(SCAN_BADGE_TAG)).toBeNull();
		await expect(
			listener({ type: BROWSER_BADGE_TYPE, action: "show", doing: "Testing" }),
		).resolves.toBe(true);
		expect(document.querySelector(SCAN_BADGE_TAG)).not.toBeNull();
	});
});
