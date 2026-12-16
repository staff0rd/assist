// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { act } from "react";
import { describe, expect, it } from "vitest";
import { makeSessionInfo } from "../../../../../../../../../test/mothers/makeSessionInfo";
import type { PrPreview } from "../../../../../../../shared/SessionInfoBase";
import { useSessionPreviewTabs } from "./useSessionPreviewTabs";

function preview(requestId: string, supersedes?: string): PrPreview {
	return {
		requestId,
		supersedes,
		title: requestId,
		body: "",
		prNumber: null,
		kind: "ask",
	};
}

function tabsFor(...openPreviews: PrPreview[]) {
	return makeSessionInfo({ id: "1", openPreviews });
}

describe("useSessionPreviewTabs", () => {
	it("selects the newest preview at first and lists every tab", () => {
		const { result } = renderHook(() =>
			useSessionPreviewTabs(tabsFor(preview("b"), preview("a"))),
		);
		expect(result.current.preview?.requestId).toBe("b");
		expect(result.current.tabs?.previews.map((p) => p.requestId)).toEqual([
			"b",
			"a",
		]);
	});

	it("keeps the selection when a new preview opens", () => {
		const { result, rerender } = renderHook((s) => useSessionPreviewTabs(s), {
			initialProps: tabsFor(preview("a")),
		});
		rerender(tabsFor(preview("b"), preview("a")));
		expect(result.current.preview?.requestId).toBe("a");
	});

	it("selects the newest remaining tab when the selected one closes", () => {
		const { result, rerender } = renderHook((s) => useSessionPreviewTabs(s), {
			initialProps: tabsFor(preview("c"), preview("b"), preview("a")),
		});
		act(() => result.current.tabs?.onSelect("b"));
		expect(result.current.preview?.requestId).toBe("b");
		rerender(tabsFor(preview("c"), preview("a")));
		expect(result.current.preview?.requestId).toBe("c");
	});

	it("follows the selected tab when it is superseded in place", () => {
		const { result, rerender } = renderHook((s) => useSessionPreviewTabs(s), {
			initialProps: tabsFor(preview("b"), preview("a")),
		});
		act(() => result.current.tabs?.onSelect("a"));
		rerender(tabsFor(preview("b"), preview("a2", "a")));
		expect(result.current.preview?.requestId).toBe("a2");
	});

	it("shows the show preview with no tabs when no decision is open", () => {
		const show = { ...preview("s"), kind: "show" as const };
		const { result } = renderHook(() =>
			useSessionPreviewTabs(
				makeSessionInfo({ id: "1", pendingPrPreview: show }),
			),
		);
		expect(result.current.preview?.requestId).toBe("s");
		expect(result.current.tabs).toBeUndefined();
	});
});
