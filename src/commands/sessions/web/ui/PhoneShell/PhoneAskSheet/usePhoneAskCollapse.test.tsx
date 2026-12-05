// @vitest-environment jsdom
import { ThemeProvider } from "@mui/material/styles";
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeSessionInfo } from "../../../../../../test/mothers/makeSessionInfo";
import type { PrPreview } from "../../../../shared/SessionInfoBase";
import { createDesignTheme } from "../../designSystem/createDesignTheme";
import type { SessionInfo } from "../../types";
import { PhoneAskSheet } from "../PhoneAskSheet";
import { questionPageStore } from "../PhoneQuestionCard/questionPageStore";
import { usePhoneAskCollapse } from "./usePhoneAskCollapse";

const question: PrPreview = {
	requestId: "q1",
	title: "Questions",
	prNumber: null,
	kind: "question",
	body: JSON.stringify({
		questions: [
			{ question: "Which layouts collapse?", header: "Layouts", options: [] },
			{ question: "How far is the tug?", header: "Tug", options: [] },
		],
	}),
};

const check: PrPreview = {
	requestId: "c1",
	title: "check",
	prNumber: null,
	kind: "check",
	body: JSON.stringify({
		title: "Footer expands the card on tap",
		steps: ["Tap it"],
	}),
};

function Harness({ session }: { session: SessionInfo }) {
	const { footer, collapsed, expand, pull, transcriptRef } =
		usePhoneAskCollapse(session);
	return (
		<>
			<div ref={transcriptRef}>
				<div data-testid="scroller" style={{ overflowY: "auto" }}>
					<div data-testid="line" />
				</div>
			</div>
			<PhoneAskSheet
				footer={footer}
				collapsed={collapsed}
				onExpand={expand}
				pull={pull}
			>
				<div data-testid="card">card</div>
			</PhoneAskSheet>
		</>
	);
}

function renderAsk(pending: PrPreview) {
	render(
		<ThemeProvider theme={createDesignTheme("dark", "touch")}>
			<Harness
				session={makeSessionInfo({ id: "s1", pendingPrPreview: pending })}
			/>
		</ThemeProvider>,
	);
	const scroller = screen.getByTestId("scroller");
	Object.defineProperty(scroller, "scrollHeight", { value: 2000 });
	Object.defineProperty(scroller, "clientHeight", { value: 400 });
	act(() => vi.advanceTimersByTime(1000));
	return scroller;
}

function scrollTo(scroller: HTMLElement, scrollTop: number) {
	scroller.scrollTop = scrollTop;
	fireEvent.scroll(scroller);
}

function collapse(scroller: HTMLElement) {
	scrollTo(scroller, 1600);
	fireEvent.touchStart(scroller);
	scrollTo(scroller, 1500);
	fireEvent.touchEnd(scroller);
}

function tug(scroller: HTMLElement) {
	act(() => vi.advanceTimersByTime(1000));
	fireEvent.touchStart(scroller);
	scrollTo(scroller, 1600);
	for (const clientY of [600, 500])
		fireEvent.touchMove(screen.getByTestId("line"), {
			touches: [{ clientY }],
		});
	fireEvent.touchEnd(scroller);
}

function footer() {
	return screen.getByRole("button", { name: /^Expand /, hidden: true });
}

function isCollapsed() {
	return screen.getByTestId("card").parentElement?.hasAttribute("inert");
}

beforeEach(() => {
	vi.useFakeTimers({ now: 10_000 });
});

afterEach(() => {
	cleanup();
	questionPageStore.forget("q1");
	vi.useRealTimers();
});

describe.each([
	{ name: "question", pending: question, caption: "Question · 1 of 2" },
	{ name: "manual check", pending: check, caption: "Manual check" },
])("usePhoneAskCollapse for a $name", ({ pending, caption }) => {
	it("collapses to a footer showing its kind", () => {
		collapse(renderAsk(pending));
		expect(isCollapsed()).toBe(true);
		expect(footer().textContent).toContain(caption);
	});

	it("expands when the footer is tapped", () => {
		collapse(renderAsk(pending));
		fireEvent.click(footer());
		expect(isCollapsed()).toBe(false);
	});

	it("expands on a tug past the bottom", () => {
		const scroller = renderAsk(pending);
		collapse(scroller);
		tug(scroller);
		expect(isCollapsed()).toBe(false);
	});
});

describe("question and check footers", () => {
	it("titles a question footer with the question on show", () => {
		collapse(renderAsk(question));
		expect(footer().textContent).toContain("Which layouts collapse?");
		act(() => questionPageStore.set("q1", 1));
		expect(footer().textContent).toContain("Question · 2 of 2");
		expect(footer().textContent).toContain("How far is the tug?");
	});

	it("titles a check footer with the check's title", () => {
		collapse(renderAsk(check));
		expect(footer().textContent).toContain("Footer expands the card on tap");
	});
});
