// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { AdvicePayload } from "../../../../../advise/AdvicePayload";
import { noHarnessCapabilities } from "../../parseHarnessCapabilities";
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

	it("is unavailable without a repo", () => {
		const { result } = renderHook(() => useShorteningLauncher("", vi.fn()));
		expect(result.current).toBeUndefined();
	});
});
