// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSidebarCollapsed } from "./useSidebarCollapsed";

const SCREEN_WIDTH = 1000;
const WIDE = 1000;
const HALF = 500;

function stubWindowWidth(width: number) {
	vi.stubGlobal("outerWidth", width);
}

function resizeWindow(width: number) {
	act(() => {
		stubWindowWidth(width);
		globalThis.dispatchEvent(new Event("resize"));
	});
}

function renderAt(width: number) {
	stubWindowWidth(width);
	return renderHook(() => useSidebarCollapsed());
}

beforeEach(() => {
	localStorage.clear();
	vi.stubGlobal("screen", { width: SCREEN_WIDTH });
	stubWindowWidth(WIDE);
});

afterEach(() => {
	vi.unstubAllGlobals();
});

describe("useSidebarCollapsed", () => {
	it("expands the sidebar by default", () => {
		const { result } = renderHook(() => useSidebarCollapsed());

		expect(result.current.collapsed).toBe(false);
	});

	it("collapses the sidebar when toggled", () => {
		const { result } = renderHook(() => useSidebarCollapsed());

		act(() => result.current.onToggleCollapsed());

		expect(result.current.collapsed).toBe(true);
	});

	it("expands the sidebar when toggled twice", () => {
		const { result } = renderHook(() => useSidebarCollapsed());

		act(() => result.current.onToggleCollapsed());
		act(() => result.current.onToggleCollapsed());

		expect(result.current.collapsed).toBe(false);
	});

	it("restores a collapsed sidebar on remount", () => {
		const first = renderHook(() => useSidebarCollapsed());
		act(() => first.result.current.onToggleCollapsed());
		first.unmount();

		const { result } = renderHook(() => useSidebarCollapsed());

		expect(result.current.collapsed).toBe(true);
	});

	it("restores a re-expanded sidebar on remount", () => {
		const first = renderHook(() => useSidebarCollapsed());
		act(() => first.result.current.onToggleCollapsed());
		act(() => first.result.current.onToggleCollapsed());
		first.unmount();

		const { result } = renderHook(() => useSidebarCollapsed());

		expect(result.current.collapsed).toBe(false);
	});

	it("persists under the assist:sidebar-collapsed key", () => {
		const { result } = renderHook(() => useSidebarCollapsed());

		act(() => result.current.onToggleCollapsed());

		expect(localStorage.getItem("assist:sidebar-collapsed")).toContain("true");
	});

	it("collapses at 60% of the screen and expands above it", () => {
		const { result } = renderAt(WIDE);

		resizeWindow(601);
		expect(result.current.collapsed).toBe(false);

		resizeWindow(600);
		expect(result.current.collapsed).toBe(true);

		resizeWindow(601);
		expect(result.current.collapsed).toBe(false);
	});

	it("stays collapsed on return from half screen when closed while wide", () => {
		const { result } = renderAt(WIDE);
		act(() => result.current.onToggleCollapsed());

		resizeWindow(HALF);
		resizeWindow(WIDE);

		expect(result.current.collapsed).toBe(true);
	});

	it("stays closed when wide even if opened at half screen", () => {
		const { result } = renderAt(WIDE);
		act(() => result.current.onToggleCollapsed());

		resizeWindow(HALF);
		act(() => result.current.onToggleCollapsed());
		expect(result.current.collapsed).toBe(false);
		resizeWindow(WIDE);

		expect(result.current.collapsed).toBe(true);
	});

	it("holds a drawer opened at half screen until the window is wide", () => {
		const { result } = renderAt(HALF);
		act(() => result.current.onToggleCollapsed());

		resizeWindow(400);
		expect(result.current.collapsed).toBe(false);
		resizeWindow(600);
		expect(result.current.collapsed).toBe(false);

		resizeWindow(WIDE);
		resizeWindow(HALF);
		expect(result.current.collapsed).toBe(true);
	});

	it("holds a drawer closed again at half screen until the window is wide", () => {
		const { result } = renderAt(HALF);
		act(() => result.current.onToggleCollapsed());
		act(() => result.current.onToggleCollapsed());

		resizeWindow(400);
		expect(result.current.collapsed).toBe(true);

		resizeWindow(WIDE);
		expect(result.current.collapsed).toBe(false);
	});

	it("starts collapsed at half screen without saving a choice", () => {
		const { result } = renderAt(HALF);

		expect(result.current.collapsed).toBe(true);
		expect(localStorage.getItem("assist:sidebar-collapsed")).toBeNull();
	});

	it("keeps the saved wide choice when toggled at half screen and reloaded", () => {
		const wide = renderAt(WIDE);
		act(() => wide.result.current.onToggleCollapsed());
		wide.unmount();
		const saved = localStorage.getItem("assist:sidebar-collapsed");

		const half = renderAt(HALF);
		act(() => half.result.current.onToggleCollapsed());
		expect(localStorage.getItem("assist:sidebar-collapsed")).toBe(saved);
		half.unmount();

		const reloadedHalf = renderAt(HALF);
		expect(reloadedHalf.result.current.collapsed).toBe(true);
		reloadedHalf.unmount();

		expect(renderAt(WIDE).result.current.collapsed).toBe(true);
	});

	it("uses the inner width where the outer width is reported as 0", () => {
		vi.stubGlobal("innerWidth", WIDE);
		const { result } = renderAt(0);
		expect(result.current.collapsed).toBe(false);

		vi.stubGlobal("innerWidth", HALF);
		resizeWindow(0);

		expect(result.current.collapsed).toBe(true);
	});
});
