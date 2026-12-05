// @vitest-environment jsdom
import { ThemeProvider } from "@mui/material/styles";
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
} from "@testing-library/react";
import { useMemo, useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PrPreview } from "../../../shared/SessionInfoBase";
import { createDesignTheme } from "../designSystem/createDesignTheme";
import { PhoneAskSheet } from "./PhoneAskSheet";
import { previewFooter } from "./PhoneAskSheet/previewFooter";
import { createPullStore } from "./PhoneAskSheet/createPullStore";
import { useAskCollapse } from "./PhoneAskSheet/useAskCollapse";
import { useReaderScrollCollapse } from "./PhoneAskSheet/useReaderScrollCollapse";
import { useTugToExpand } from "./PhoneAskSheet/useTugToExpand";

function preview(requestId: string): PrPreview {
	return {
		requestId,
		title: "Collapse phone ask cards",
		body: "",
		prNumber: null,
		kind: "backlog-item",
	};
}

function Harness({ shown }: { shown: PrPreview }) {
	const { collapsed, collapse, expand } = useAskCollapse(shown.requestId);
	const ref = useRef<HTMLDivElement>(null);
	useReaderScrollCollapse(ref, {
		collapsible: true,
		collapsed,
		onCollapse: collapse,
	});
	const pull = useMemo(createPullStore, []);
	useTugToExpand(ref, { collapsed, onExpand: expand }, pull);
	return (
		<>
			<div ref={ref}>
				<div data-testid="scroller" style={{ overflowY: "auto" }}>
					<div data-testid="line" />
				</div>
			</div>
			<PhoneAskSheet
				footer={previewFooter(shown)}
				collapsed={collapsed}
				onExpand={expand}
				pull={pull}
			>
				<div data-testid="card">card</div>
			</PhoneAskSheet>
		</>
	);
}

function renderSheet(shown = preview("r1")) {
	const theme = createDesignTheme("dark", "touch");
	const view = render(
		<ThemeProvider theme={theme}>
			<Harness shown={shown} />
		</ThemeProvider>,
	);
	const scroller = screen.getByTestId("scroller");
	Object.defineProperty(scroller, "scrollHeight", { value: 2000 });
	Object.defineProperty(scroller, "clientHeight", { value: 400 });
	act(() => vi.advanceTimersByTime(1000));
	return {
		scroller,
		rerender: (next: PrPreview) =>
			view.rerender(
				<ThemeProvider theme={theme}>
					<Harness shown={next} />
				</ThemeProvider>,
			),
	};
}

function scrollTo(scroller: HTMLElement, scrollTop: number) {
	scroller.scrollTop = scrollTop;
	fireEvent.scroll(scroller);
}

function footer() {
	return screen.getByRole("button", {
		name: /Expand Backlog item/,
		hidden: true,
	});
}

function caption() {
	return footer().querySelector("div > div > div")?.textContent;
}

function drag(...ys: number[]) {
	for (const clientY of ys)
		fireEvent.touchMove(screen.getByTestId("line"), {
			touches: [{ clientY }],
		});
}

function collapseThenReachBottom(scroller: HTMLElement, bottom = 1600) {
	readerScrollsUp(scroller);
	act(() => vi.advanceTimersByTime(1000));
	fireEvent.touchStart(scroller);
	scrollTo(scroller, bottom);
}

function isCollapsed() {
	return screen.getByTestId("card").parentElement?.hasAttribute("inert");
}

function readerScrollsUp(scroller: HTMLElement) {
	scrollTo(scroller, 1600);
	fireEvent.touchStart(scroller);
	scrollTo(scroller, 1500);
	fireEvent.touchEnd(scroller);
}

beforeEach(() => {
	vi.useFakeTimers({ now: 10_000 });
});

afterEach(() => {
	cleanup();
	vi.useRealTimers();
});

describe("PhoneAskSheet", () => {
	it("starts expanded with the footer inert", () => {
		renderSheet();
		expect(isCollapsed()).toBe(false);
		expect(footer().hasAttribute("inert")).toBe(true);
	});

	it("collapses on a reader's upward scroll beyond 48px from the bottom", () => {
		const { scroller } = renderSheet();
		readerScrollsUp(scroller);
		expect(isCollapsed()).toBe(true);
		expect(footer().hasAttribute("inert")).toBe(false);
		expect(footer().textContent).toContain("Backlog item · needs you");
		expect(footer().textContent).toContain("Collapse phone ask cards");
	});

	it("does not collapse on a scroll with no reader input", () => {
		const { scroller } = renderSheet();
		scrollTo(scroller, 1600);
		scrollTo(scroller, 1000);
		expect(isCollapsed()).toBe(false);
	});

	it("does not collapse within 48px of the bottom", () => {
		const { scroller } = renderSheet();
		scrollTo(scroller, 1600);
		fireEvent.touchStart(scroller);
		scrollTo(scroller, 1560);
		expect(isCollapsed()).toBe(false);
	});

	it("does not collapse once wheel input is stale", () => {
		const { scroller } = renderSheet();
		fireEvent.wheel(scroller);
		act(() => vi.advanceTimersByTime(1000));
		scrollTo(scroller, 1600);
		scrollTo(scroller, 1000);
		expect(isCollapsed()).toBe(false);
	});

	it("collapses on a wheel scroll up", () => {
		const { scroller } = renderSheet();
		scrollTo(scroller, 1600);
		fireEvent.wheel(scroller);
		scrollTo(scroller, 1000);
		expect(isCollapsed()).toBe(true);
	});

	it("does not expand on scrolling back to the bottom", () => {
		const { scroller } = renderSheet();
		readerScrollsUp(scroller);
		act(() => vi.advanceTimersByTime(1000));
		fireEvent.touchStart(scroller);
		scrollTo(scroller, 1600);
		expect(isCollapsed()).toBe(true);
	});

	it("expands when the footer is tapped", () => {
		const { scroller } = renderSheet();
		readerScrollsUp(scroller);
		fireEvent.click(footer());
		expect(isCollapsed()).toBe(false);
	});

	it("ignores reader scrolls just after a change", () => {
		const { scroller } = renderSheet();
		readerScrollsUp(scroller);
		fireEvent.click(footer());
		fireEvent.touchStart(scroller);
		scrollTo(scroller, 1000);
		expect(isCollapsed()).toBe(false);
	});

	it("arrives expanded for a new requestId", () => {
		const { scroller, rerender } = renderSheet();
		readerScrollsUp(scroller);
		rerender(preview("r2"));
		expect(isCollapsed()).toBe(false);
	});

	it("does not expand on dragging to the bottom and letting go", () => {
		const { scroller } = renderSheet();
		readerScrollsUp(scroller);
		act(() => vi.advanceTimersByTime(1000));
		fireEvent.touchStart(scroller);
		drag(600, 500);
		scrollTo(scroller, 1600);
		fireEvent.touchEnd(scroller);
		expect(isCollapsed()).toBe(true);
	});

	it("does not tug while the transcript is above the bottom", () => {
		const { scroller } = renderSheet();
		readerScrollsUp(scroller);
		drag(600, 400);
		fireEvent.touchEnd(scroller);
		expect(isCollapsed()).toBe(true);
	});

	it("shows Release to open past the threshold and expands on release", () => {
		const { scroller } = renderSheet();
		collapseThenReachBottom(scroller);
		drag(600, 560);
		expect(caption()).toBe("Keep pulling to open");
		drag(520);
		expect(caption()).toBe("Release to open");
		expect(isCollapsed()).toBe(true);
		fireEvent.touchEnd(scroller);
		expect(isCollapsed()).toBe(false);
	});

	it("springs back on release short of the threshold", () => {
		const { scroller } = renderSheet();
		collapseThenReachBottom(scroller);
		drag(600, 540);
		fireEvent.touchEnd(scroller);
		expect(isCollapsed()).toBe(true);
		expect(caption()).toBe("Backlog item · needs you");
	});

	it("counts iOS overscroll past the end as the bottom", () => {
		const { scroller } = renderSheet();
		collapseThenReachBottom(scroller, 1640);
		drag(600, 500);
		fireEvent.touchEnd(scroller);
		expect(isCollapsed()).toBe(false);
	});

	it("resets the pull when the reader scrolls back up mid-tug", () => {
		const { scroller } = renderSheet();
		collapseThenReachBottom(scroller);
		drag(600, 500);
		scrollTo(scroller, 1400);
		drag(520);
		fireEvent.touchEnd(scroller);
		expect(isCollapsed()).toBe(true);
	});

	it("treats continued wheel scrolling past the bottom as the tug", () => {
		const { scroller } = renderSheet();
		readerScrollsUp(scroller);
		scrollTo(scroller, 1600);
		fireEvent.wheel(scroller, { deltaY: 40 });
		act(() => vi.advanceTimersByTime(200));
		fireEvent.wheel(scroller, { deltaY: 40 });
		expect(caption()).toBe("Release to open");
		act(() => vi.advanceTimersByTime(450));
		expect(isCollapsed()).toBe(false);
	});

	it("springs back when wheel scrolling past the bottom stops short", () => {
		const { scroller } = renderSheet();
		readerScrollsUp(scroller);
		scrollTo(scroller, 1600);
		fireEvent.wheel(scroller, { deltaY: 40 });
		act(() => vi.advanceTimersByTime(500));
		fireEvent.wheel(scroller, { deltaY: 20 });
		act(() => vi.advanceTimersByTime(500));
		expect(isCollapsed()).toBe(true);
		expect(caption()).toBe("Backlog item · needs you");
	});
});
