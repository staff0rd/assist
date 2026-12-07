// @vitest-environment jsdom
import { ThemeProvider } from "@mui/material/styles";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createDesignTheme } from "../../designSystem/createDesignTheme";
import type { HomeNodeApi } from "../../HomeNodeGate/useHomeNode";
import { HomeNodeContext } from "../../HomeNodeGate/useHomeNodeContext";
import { type NodesSheetView, PhoneNodesSheet } from "../PhoneNodesSheet";
import type { NodesSheetStatus } from "./PhoneNodeStatus";

vi.mock(
	"../../App/UsageHistoryView/useUsageHistoryPage/fetchUsageHistory",
	() => ({
		fetchUsageHistory: vi.fn(async () => ({ rows: [], total: 0 })),
	}),
);

afterEach(cleanup);

const now = Math.floor(Date.now() / 1000);
const status: NodesSheetStatus = {
	nodes: null,
	sessions: [],
	rateLimits: {
		five_hour: { used_percentage: 72.4, resets_at: now + 2 * 3600 + 630 },
	},
	harnessRateLimits: {
		codex: { seven_day: { used_percentage: 12, resets_at: now + 86400 } },
	},
};

const homeNode = {
	loaded: true,
	nodes: [],
	home: undefined,
	connection: { kind: "connected", health: { version: "1.3.0" } },
	choose: () => {},
} as unknown as HomeNodeApi;

function renderSheet(view: NodesSheetView) {
	const onView = vi.fn();
	render(
		<ThemeProvider theme={createDesignTheme("dark")}>
			<HomeNodeContext.Provider value={homeNode}>
				<PhoneNodesSheet view={view} onView={onView} status={status} />
			</HomeNodeContext.Provider>
		</ThemeProvider>,
	);
	return onView;
}

describe("phone rate limit rows", () => {
	it("opens the tapped row's harness and window", () => {
		const onView = renderSheet({ kind: "list" });
		fireEvent.click(screen.getByRole("button", { name: /Codex · 7d/ }));
		expect(onView).toHaveBeenCalledWith({
			kind: "rateLimit",
			harness: "codex",
			window: "seven_day",
		});
	});

	it("shows the current cycle under the row's label", () => {
		const onView = renderSheet({
			kind: "rateLimit",
			harness: "claude",
			window: "five_hour",
		});
		expect(screen.getByText("Claude · 5h")).toBeTruthy();
		const cycle = screen.getByTestId("phone-current-cycle");
		expect(cycle.textContent).toContain("72%used");
		expect(cycle.textContent).toContain("Resets in2h 10m");
		expect(cycle.textContent).toContain("Resets at");
		expect(cycle.textContent).toContain("Window5 hours");
		fireEvent.click(screen.getByRole("button", { name: "Back" }));
		expect(onView).toHaveBeenCalledWith({ kind: "list" });
	});

	it("notes when the window has no live reading", () => {
		renderSheet({ kind: "rateLimit", harness: "codex", window: "five_hour" });
		expect(screen.getByText("No current Codex · 5h reading.")).toBeTruthy();
	});
});
