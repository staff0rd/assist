// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { act } from "react";
import { beforeEach, describe, expect, it } from "vitest";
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

let sessionCount = 0;

/* why: previewTabMarkers remembers sessions at module scope, so each test
 * gets a session id no other test has shown. */
function tabsSession() {
	sessionCount += 1;
	const id = `s${sessionCount}`;
	return (...openPreviews: PrPreview[]) =>
		makeSessionInfo({ id, openPreviews });
}

describe("useSessionPreviewTabs", () => {
	let tabsFor: ReturnType<typeof tabsSession>;
	beforeEach(() => {
		tabsFor = tabsSession();
	});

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

	it("selects a new preview when it opens", () => {
		const { result, rerender } = renderHook((s) => useSessionPreviewTabs(s), {
			initialProps: tabsFor(preview("b"), preview("a")),
		});
		act(() => result.current.tabs?.onSelect("a"));
		rerender(tabsFor(preview("c"), preview("b"), preview("a")));
		expect(result.current.preview?.requestId).toBe("c");
		expect(result.current.tabs?.markerOf(preview("c"))).toBeUndefined();
	});

	it("selects the revision of a background tab", () => {
		const { result, rerender } = renderHook((s) => useSessionPreviewTabs(s), {
			initialProps: tabsFor(preview("b"), preview("a")),
		});
		const revised = preview("a2", "a");
		rerender(tabsFor(preview("b"), revised));
		expect(result.current.preview?.requestId).toBe("a2");
		expect(result.current.tabs?.markerOf(revised)).toBeUndefined();
	});

	it("selects the newest of several previews that arrive at once", () => {
		const { result, rerender } = renderHook((s) => useSessionPreviewTabs(s), {
			initialProps: tabsFor(preview("a")),
		});
		rerender(tabsFor(preview("c"), preview("b"), preview("a")));
		expect(result.current.preview?.requestId).toBe("c");
	});

	it("does not treat previews open at mount as arrivals", () => {
		const { result, rerender } = renderHook((s) => useSessionPreviewTabs(s), {
			initialProps: tabsFor(preview("c"), preview("b"), preview("a")),
		});
		expect(result.current.preview?.requestId).toBe("c");
		act(() => result.current.tabs?.onSelect("a"));
		rerender(tabsFor(preview("c"), preview("b"), preview("a")));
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

	it("selects a lone show without a tab strip", () => {
		const show = { ...preview("s"), kind: "show" as const };
		const { result } = renderHook(() =>
			useSessionPreviewTabs(makeSessionInfo({ id: "old", pendingShow: show })),
		);
		expect(result.current.preview?.requestId).toBe("s");
		expect(result.current.tabs).toBeUndefined();
	});

	it("shows the tab strip only once a second preview opens", () => {
		const { result, rerender } = renderHook((s) => useSessionPreviewTabs(s), {
			initialProps: tabsFor(preview("a")),
		});
		expect(result.current.tabs).toBeUndefined();
		rerender(tabsFor(preview("b"), preview("a")));
		expect(result.current.tabs?.previews).toHaveLength(2);
		rerender(tabsFor(preview("b")));
		expect(result.current.tabs).toBeUndefined();
		expect(result.current.preview?.requestId).toBe("b");
	});

	it("marks a tab that opened while the pane was away unseen until it is selected", () => {
		const first = renderHook(() =>
			useSessionPreviewTabs(tabsFor(preview("unseen-a"))),
		);
		first.unmount();
		const { result } = renderHook(() =>
			useSessionPreviewTabs(
				tabsFor(preview("unseen-c"), preview("unseen-b"), preview("unseen-a")),
			),
		);
		const markerOf = () => result.current.tabs?.markerOf;
		expect(result.current.preview?.requestId).toBe("unseen-c");
		expect(markerOf()?.(preview("unseen-b"))).toBe("unseen");
		expect(markerOf()?.(preview("unseen-a"))).toBeUndefined();
		act(() => result.current.tabs?.onSelect("unseen-b"));
		act(() => result.current.tabs?.onSelect("unseen-a"));
		expect(markerOf()?.(preview("unseen-b"))).toBeUndefined();
	});

	it("marks a tab revised while the pane was away until it is selected", () => {
		const first = renderHook(() =>
			useSessionPreviewTabs(tabsFor(preview("rev-b"), preview("rev-a"))),
		);
		first.unmount();
		const revised = preview("rev-a2", "rev-a");
		const { result } = renderHook(() =>
			useSessionPreviewTabs(tabsFor(preview("rev-b"), revised)),
		);
		expect(result.current.preview?.requestId).toBe("rev-b");
		expect(result.current.tabs?.markerOf(revised)).toBe("revised");
		act(() => result.current.tabs?.onSelect("rev-a2"));
		expect(result.current.tabs?.markerOf(revised)).toBeUndefined();
	});

	it("treats previews already open when a session is first shown as viewed", () => {
		const { result } = renderHook(() =>
			useSessionPreviewTabs(tabsFor(preview("b"), preview("a"))),
		);
		expect(result.current.tabs?.markerOf(preview("a"))).toBeUndefined();
	});
});
