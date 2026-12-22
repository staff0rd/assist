// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { renderHook, act } from "@testing-library/react";
import {
	closeRulesPanel,
	openRulesPanel,
	toggleRulesPanelMode,
	useRulesPanel,
} from "./useRulesPanel";

beforeEach(() => closeRulesPanel());

describe("useRulesPanel", () => {
	it("opens at half width on the rules", () => {
		const { result } = renderHook(() => useRulesPanel());
		act(() => openRulesPanel());
		expect(result.current).toEqual({ open: true, view: "rules", mode: "half" });
	});

	it("switches to the payload and back in the same panel", () => {
		const { result } = renderHook(() => useRulesPanel());
		act(() => openRulesPanel());
		act(() => toggleRulesPanelMode());
		act(() => openRulesPanel("payload"));
		expect(result.current).toEqual({
			open: true,
			view: "payload",
			mode: "full",
		});
		act(() => openRulesPanel("rules"));
		expect(result.current.view).toBe("rules");
	});

	it("resets to half when closed", () => {
		const { result } = renderHook(() => useRulesPanel());
		act(() => openRulesPanel());
		act(() => toggleRulesPanelMode());
		act(() => closeRulesPanel());
		act(() => openRulesPanel());
		expect(result.current.mode).toBe("half");
	});
});
