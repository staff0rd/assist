// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { AdvicePayload } from "../../../../../advise/AdvicePayload";
import { noHarnessCapabilities } from "../../parseHarnessCapabilities";
import {
	closeRulesPanel,
	openRulesPanel,
	toggleRulesPanelMode,
	useRulesPanel,
} from "../useRulesPanel";
import { useShorteningLauncher } from "./useShorteningLauncher";

vi.mock("../../useHarnessCapabilities", () => ({
	useHarnessCapabilities: () => ({
		...noHarnessCapabilities,
		runHarness: "codex",
		features: {
			session: {
				claude: { available: true },
				codex: { available: true },
			},
		},
	}),
}));

const payload: AdvicePayload = {
	markdown: "",
	chars: 10_271,
	sections: [],
	scopes: [],
};

describe("useShorteningLauncher", () => {
	it("starts a new prompt session in the repo with the shortening request", () => {
		const create = vi.fn();
		const { result } = renderHook(() => useShorteningLauncher("/repo", create));
		result.current?.(payload);
		expect(create).toHaveBeenCalledWith(
			"codex",
			expect.stringMatching(
				/^Suggest how to shorten(?![^]*prompt-audit)[^]*--path "\/repo"/,
			),
			"/repo",
			undefined,
			true,
		);
	});

	it("returns a full-window Rules panel to half so the new session shows", () => {
		closeRulesPanel();
		openRulesPanel();
		toggleRulesPanelMode();
		const { result } = renderHook(() => ({
			launch: useShorteningLauncher("/repo", vi.fn()),
			panel: useRulesPanel(),
		}));
		expect(result.current.panel.mode).toBe("full");
		act(() => result.current.launch?.(payload));
		expect(result.current.panel).toEqual({
			open: true,
			view: "rules",
			mode: "half",
		});
	});

	it("is unavailable without a repo", () => {
		const { result } = renderHook(() => useShorteningLauncher("", vi.fn()));
		expect(result.current).toBeUndefined();
	});
});
