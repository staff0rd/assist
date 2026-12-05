// @vitest-environment jsdom
import { ThemeProvider } from "@mui/material/styles";
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
} from "@testing-library/react";
import { useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PrPreview } from "../../../shared/SessionInfoBase";
import { createDesignTheme } from "../designSystem/createDesignTheme";
import { PhoneAskSheet } from "./PhoneAskSheet";
import { previewFooter } from "./PhoneAskSheet/previewFooter";
import { useAskCollapse } from "./PhoneAskSheet/useAskCollapse";
import { useReaderScrollCollapse } from "./PhoneAskSheet/useReaderScrollCollapse";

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
	return (
		<>
			<div ref={ref}>
				<div data-testid="scroller" />
			</div>
			<PhoneAskSheet
				footer={previewFooter(shown)}
				collapsed={collapsed}
				onExpand={expand}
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
});
