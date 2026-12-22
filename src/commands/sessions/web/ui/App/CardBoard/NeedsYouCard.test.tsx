// @vitest-environment jsdom
import { ThemeProvider } from "@mui/material/styles";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { makeSessionInfo } from "../../../../../../test/mothers/makeSessionInfo";
import { createDesignTheme } from "../../designSystem/createDesignTheme";
import type { SessionInfo } from "../../types";
import { ShowBrowserPromptContext } from "../../useShowBrowserPrompt";
import { NeedsYouCard } from "./NeedsYouCard";

afterEach(cleanup);

const theme = createDesignTheme("dark");

function renderCard(
	overrides: Partial<SessionInfo>,
	{ onOpen = () => {}, show = async (_id: string) => {} } = {},
) {
	render(
		<MemoryRouter>
			<ThemeProvider theme={theme}>
				<ShowBrowserPromptContext.Provider value={show}>
					<NeedsYouCard
						session={makeSessionInfo({
							activity: {
								kind: "backlog",
								itemId: 1,
								startedAt: 0,
								phase: 2,
								totalPhases: 3,
								phaseName: "Wire the footer",
							},
							...overrides,
						})}
						selected={false}
						onOpen={onOpen}
					/>
				</ShowBrowserPromptContext.Provider>
			</ThemeProvider>
		</MemoryRouter>,
	);
}

function currentSegmentColor() {
	const segment = screen
		.getByTestId("card-phase-progress")
		.querySelector('[data-state="current"]');
	return segment && getComputedStyle(segment).backgroundColor;
}

function cssColor(color: string) {
	const probe = document.createElement("div");
	probe.style.backgroundColor = color;
	return probe.style.backgroundColor;
}

describe("NeedsYouCard", () => {
	it("colours the current phase amber while awaiting approval", () => {
		renderCard({ status: "waiting" });

		expect(
			screen.getByRole("group", { name: "Phase 2 of 3: Wire the footer" }),
		).toBeTruthy();
		expect(currentSegmentColor()).toBe(cssColor(theme.palette.warning.main));
	});

	it("colours the current phase teal when a check is pending", () => {
		renderCard({
			status: "running",
			pendingPrPreview: {
				requestId: "r",
				title: "Check",
				body: "",
				prNumber: null,
				kind: "check",
			},
		});

		expect(currentSegmentColor()).toBe(cssColor(theme.palette.check.main));
	});

	it("names the Firefox prompt the session is blocked on", () => {
		renderCard({
			status: "running",
			browserPrompt: { wants: "act on github.com", since: 1 },
		});

		expect(screen.getByRole("button", { name: "Browser" }).title).toBe(
			"Firefox is asking to let assist act on github.com. Click to show it.",
		);
		expect(screen.queryByText("Waiting")).toBeNull();
	});

	it("brings the prompt forward without opening the card", () => {
		const onOpen = vi.fn();
		const show = vi.fn(async () => {});
		renderCard(
			{
				id: "7",
				status: "running",
				browserPrompt: { wants: "act on github.com", since: 1 },
			},
			{ onOpen, show },
		);

		fireEvent.click(screen.getByRole("button", { name: "Browser" }));

		expect(show).toHaveBeenCalledWith("7");
		expect(onOpen).not.toHaveBeenCalled();
	});

	it("shows a pending question ahead of a Firefox prompt", () => {
		renderCard({
			status: "running",
			browserPrompt: { wants: "act on github.com", since: 1 },
			pendingPrPreview: {
				requestId: "r",
				title: "Which one?",
				body: "",
				prNumber: null,
				kind: "question",
			},
		});

		expect(screen.getByText("Question")).toBeTruthy();
		expect(screen.queryByText("Browser")).toBeNull();
	});

	it("shows no footer for sessions that are not backlog runs", () => {
		renderCard({ status: "waiting", activity: undefined });

		expect(screen.queryByTestId("card-phase-progress")).toBeNull();
	});
});
