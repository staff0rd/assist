// @vitest-environment jsdom
import { ThemeProvider } from "@mui/material/styles";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { UsagePeakRow } from "../../../../../../../shared/db/listUsagePeaks";
import { createDesignTheme } from "../../../designSystem/createDesignTheme";
import { PhonePastCycles } from "./PhonePastCycles";

const fetchUsageHistory = vi.hoisted(() => vi.fn());
vi.mock(
	"../../../App/UsageHistoryView/useUsageHistoryPage/fetchUsageHistory",
	() => ({ fetchUsageHistory }),
);

afterEach(() => {
	cleanup();
	fetchUsageHistory.mockReset();
});

const peak = (overrides: Partial<UsagePeakRow>): UsagePeakRow => ({
	window: "codex:seven_day",
	resetsAt: 1_800_000_000,
	segment: 0,
	usedPercentage: 40,
	resetDetected: false,
	tokensUp: 96_000,
	tokensDown: 2_400_000,
	cacheWriteTokens: 5_000,
	cacheReadTokens: 7_000,
	createdAt: new Date("2026-12-01T00:00:00Z"),
	avgContextPct: 41.2,
	phaseCount: 18,
	...overrides,
});

function renderPast() {
	render(
		<ThemeProvider theme={createDesignTheme("dark")}>
			<PhonePastCycles harness="codex" window="seven_day" label="Codex 7d" />
		</ThemeProvider>,
	);
}

describe("PhonePastCycles", () => {
	it("fetches the tapped harness and window and lists its cycles", async () => {
		fetchUsageHistory.mockResolvedValue({
			rows: [
				peak({ usedPercentage: 96.4 }),
				peak({
					resetsAt: 1_799_000_000,
					usedPercentage: 68,
					resetDetected: true,
				}),
			],
			total: 2,
		});
		renderPast();
		const rows = await screen.findAllByTestId("phone-past-cycle");
		expect(fetchUsageHistory).toHaveBeenCalledWith(0, 30, "codex:seven_day");
		expect(rows).toHaveLength(2);
		expect(rows[0].textContent).toContain("96%");
		expect(rows[0].textContent).toContain(
			"avg ctx 41% · 18 phases · 2.4M in · 96.0k out",
		);
		expect(rows[0].textContent).not.toContain("reset");
		expect(rows[1].textContent).toContain("68%");
		expect(rows[1].textContent).toContain("reset");
	});

	it("says when no past cycles are recorded", async () => {
		fetchUsageHistory.mockResolvedValue({ rows: [], total: 0 });
		renderPast();
		expect(
			await screen.findByText("No past Codex 7d cycles recorded yet."),
		).toBeTruthy();
	});

	it("shows the fetch error in the group", async () => {
		fetchUsageHistory.mockRejectedValue(
			new Error("Failed to load usage history (HTTP 500)."),
		);
		renderPast();
		expect(
			await screen.findByText("Failed to load usage history (HTTP 500)."),
		).toBeTruthy();
	});
});
