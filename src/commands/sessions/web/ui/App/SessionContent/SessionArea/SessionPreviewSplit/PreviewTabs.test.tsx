// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { PrPreview } from "../../../../../../shared/SessionInfoBase";
import { PreviewTabs } from "./PreviewTabs";
import type { PreviewTabMarker } from "./PreviewTabs/previewTabMarkers";

const ask: PrPreview = {
	requestId: "ask-1",
	title: "Plan",
	body: "",
	prNumber: null,
	kind: "ask",
};
const show: PrPreview = {
	...ask,
	requestId: "show-1",
	title: "Notes",
	kind: "show",
};

afterEach(cleanup);

function renderTabs(
	markerOf: (p: PrPreview) => PreviewTabMarker | undefined = () => undefined,
) {
	const onSelect = vi.fn();
	const onClose = vi.fn();
	render(
		<PreviewTabs
			previews={[show, ask]}
			selectedId="ask-1"
			onSelect={onSelect}
			markerOf={markerOf}
			onClose={onClose}
		/>,
	);
	return { onSelect, onClose };
}

describe("PreviewTabs", () => {
	it("closes a show tab with its × without selecting it", () => {
		const { onSelect, onClose } = renderTabs();

		fireEvent.click(screen.getByRole("button", { name: "Close Notes" }));

		expect(onClose).toHaveBeenCalledWith("show-1");
		expect(onSelect).not.toHaveBeenCalled();
	});

	it("closes a decision tab with its × without selecting it", () => {
		const { onSelect, onClose } = renderTabs();

		fireEvent.click(screen.getByRole("button", { name: "Close Plan" }));

		expect(onClose).toHaveBeenCalledWith("ask-1");
		expect(onSelect).not.toHaveBeenCalled();
	});

	it("shows the unseen dot and the Revised marker", () => {
		renderTabs((p) => (p.kind === "show" ? "unseen" : "revised"));

		expect(screen.getByRole("img", { name: "Unseen" })).toBeTruthy();
		expect(screen.getByText("Revised")).toBeTruthy();
	});
});
