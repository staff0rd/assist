// @vitest-environment jsdom
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PrPreview } from "../../../shared/SessionInfoBase";
import { usePreviewPanel } from "./SessionContent/SessionArea/SessionPreviewSplit/PrPreviewSplit/usePreviewPanel";
import { SplitPanel } from "./SplitPanel";
import { panelKey } from "./SplitPanel/panelKey";
import { SplitPanelBar } from "./SplitPanel/SplitPanelBar";
import type { SplitPanelSource } from "./SplitPanel/SplitPanelSource";
import {
	closeRulesPanel,
	openRulesPanel,
	toggleRulesPanelMode,
	useRulesPanel,
} from "./useRulesPanel";
import { raisePanel } from "./SplitPanel/raisePanel";
import { setPreviewWidthMode } from "./usePreviewWidthMode";

const show: PrPreview = {
	requestId: "show-1",
	title: "Notes",
	body: "Shown body",
	prNumber: null,
	kind: "show",
};

function useRulesSource(): SplitPanelSource {
	const { open, mode } = useRulesPanel();
	return {
		key: panelKey("rules"),
		content: open ? (
			<SplitPanelBar
				title="Rules"
				subtitle="sub"
				subject="Rules"
				onClose={closeRulesPanel}
			/>
		) : null,
		mode,
		onToggleMode: toggleRulesPanelMode,
	};
}

function Split({
	preview,
	diff = false,
}: {
	preview: PrPreview | null;
	diff?: boolean;
}) {
	const previewSource = usePreviewPanel({
		sessionId: "s1",
		preview,
		onDecision: vi.fn(),
	});
	const diffSource: SplitPanelSource = {
		key: panelKey("diff", "s1"),
		content: diff ? (
			<div data-testid="diff" style={{ overflow: "auto" }}>
				Diff body
			</div>
		) : null,
		mode: "full",
		onToggleMode: () => {},
	};
	return (
		<SplitPanel sources={[diffSource, previewSource, useRulesSource()]}>
			<div data-testid="terminal" />
		</SplitPanel>
	);
}

function shownText(text: string) {
	return screen.getByText(text).closest("[inert]") === null;
}

function terminalWidth() {
	return getComputedStyle(
		screen.getByTestId("terminal").parentElement as HTMLElement,
	).width;
}

beforeEach(() => {
	closeRulesPanel();
	setPreviewWidthMode("s1", "half");
});

afterEach(cleanup);

describe("SplitPanel with Rules", () => {
	it("opens Rules at half width beside the terminal, fills and closes", () => {
		render(<Split preview={null} />);
		expect(terminalWidth()).toBe("100%");

		act(() => openRulesPanel());
		expect(terminalWidth()).toBe("50%");

		fireEvent.click(screen.getByLabelText("Fill the window with Rules"));
		expect(terminalWidth()).toBe("0%");
		fireEvent.click(screen.getByLabelText("Show terminal beside Rules"));
		expect(terminalWidth()).toBe("50%");

		fireEvent.click(screen.getByLabelText("Close Rules"));
		expect(terminalWidth()).toBe("100%");
	});

	it("gives the panel to a preview and brings Rules back when it closes", () => {
		act(() => openRulesPanel());
		const { rerender } = render(<Split preview={null} />);
		expect(screen.getByText("Rules")).toBeTruthy();

		rerender(<Split preview={show} />);
		expect(shownText("Rules")).toBe(false);
		expect(shownText("Shown body")).toBe(true);

		rerender(<Split preview={null} />);
		expect(shownText("Rules")).toBe(true);
		expect(terminalWidth()).toBe("50%");
	});

	it("shows only the newest panel and brings the one underneath back with its width", () => {
		act(() => openRulesPanel());
		const { rerender } = render(<Split preview={null} />);

		rerender(<Split preview={null} diff />);
		expect(shownText("Diff body")).toBe(true);
		expect(shownText("Rules")).toBe(false);
		expect(terminalWidth()).toBe("0%");

		rerender(<Split preview={show} diff />);
		expect(shownText("Shown body")).toBe(true);
		expect(shownText("Diff body")).toBe(false);
		expect(terminalWidth()).toBe("50%");

		const diff = screen.getByTestId("diff");
		rerender(<Split preview={null} diff />);
		expect(shownText("Diff body")).toBe(true);
		expect(screen.getByTestId("diff")).toBe(diff);
		expect(terminalWidth()).toBe("0%");

		rerender(<Split preview={null} />);
		expect(shownText("Rules")).toBe(true);
		expect(terminalWidth()).toBe("50%");
	});

	it("puts Rules back on top when it is opened again over a diff", () => {
		act(() => openRulesPanel());
		const { rerender } = render(<Split preview={null} />);
		rerender(<Split preview={null} diff />);
		expect(shownText("Rules")).toBe(false);

		act(() => raisePanel(panelKey("rules")));
		expect(shownText("Rules")).toBe(true);
	});
});
