// @vitest-environment jsdom
import { ThemeProvider } from "@mui/material/styles";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AutopilotItemView } from "../../../autopilot/AutopilotItemView";
import { createDesignTheme } from "../../designSystem/createDesignTheme";
import { PhoneDeliveredSection } from "./PhoneDeliveredSection";

afterEach(cleanup);

const item = (id: number, status: string): AutopilotItemView =>
	({ id, name: `Item ${id}`, status }) as AutopilotItemView;

function renderDelivered(delivered: AutopilotItemView[]) {
	render(
		<ThemeProvider theme={createDesignTheme("light", "touch")}>
			<PhoneDeliveredSection
				delivered={delivered}
				handlers={{
					busy: false,
					onItem: vi.fn(),
					onStop: vi.fn(),
					onOpen: vi.fn(),
					onResume: vi.fn(),
				}}
			/>
		</ThemeProvider>,
	);
}

const finished = (count: number) =>
	Array.from({ length: count }, (_, i) => item(i + 1, "done"));

describe("PhoneDeliveredSection", () => {
	it("pins the stalled item and shows the latest 5 finished, then all", () => {
		renderDelivered([...finished(7), item(99, "in-progress")]);
		expect(screen.getByText("8")).toBeTruthy();
		expect(screen.getByText("Item 99")).toBeTruthy();
		expect(screen.getByRole("button", { name: "Resume" })).toBeTruthy();
		expect(screen.getByText("Item 5")).toBeTruthy();
		expect(screen.queryByText("Item 6")).toBeNull();
		fireEvent.click(
			screen.getByRole("button", { name: "Show all 8 delivered" }),
		);
		expect(screen.getByText("Item 7")).toBeTruthy();
		expect(screen.getByText("Item 99")).toBeTruthy();
		fireEvent.click(screen.getByRole("button", { name: "Show the latest 5" }));
		expect(screen.queryByText("Item 6")).toBeNull();
	});

	it("hides the toggle when the finished items fit", () => {
		renderDelivered([...finished(5), item(99, "in-progress")]);
		expect(screen.getByText("Item 5")).toBeTruthy();
		expect(screen.queryByRole("button", { name: /Show/ })).toBeNull();
	});
});
