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
import { PrPreviewSplit } from "./SessionContent/SessionArea/SessionPreviewSplit/PrPreviewSplit";
import { SplitPanelBar } from "./SplitPanel/SplitPanelBar";
import type { SplitPanelSource } from "./SplitPanel/SplitPanelSource";
import {
	closeRulesPanel,
	openRulesPanel,
	toggleRulesPanelMode,
	useRulesPanel,
} from "./useRulesPanel";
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

function Split({ preview }: { preview: PrPreview | null }) {
	return (
		<PrPreviewSplit
			sessionId="s1"
			preview={preview}
			onDecision={vi.fn()}
			fallback={useRulesSource()}
		>
			<div data-testid="terminal" />
		</PrPreviewSplit>
	);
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
		expect(screen.queryByText("Rules")).toBeNull();
		expect(screen.getByText("Shown body")).toBeTruthy();

		rerender(<Split preview={null} />);
		expect(screen.getByText("Rules")).toBeTruthy();
		expect(terminalWidth()).toBe("50%");
	});
});
