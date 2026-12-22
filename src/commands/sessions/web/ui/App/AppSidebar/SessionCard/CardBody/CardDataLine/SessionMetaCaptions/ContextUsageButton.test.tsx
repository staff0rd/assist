// @vitest-environment jsdom
import {
	cleanup,
	fireEvent,
	screen,
	waitFor,
	within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type {
	ContextBreakdown,
	ContextBreakdownReply,
} from "../../../../../../../../../../shared/ContextBreakdown";
import { makeContextBreakdown } from "../../../../../../../../../../test/mothers/makeContextBreakdown";
import { makeSessionInfo } from "../../../../../../../../../../test/mothers/makeSessionInfo";
import { renderWithTheme } from "../../../../../../../../../../test/renderWithTheme";
import type { SessionInfo } from "../../../../../../types";
import {
	type ReadContext,
	ReadContextContext,
} from "../../../../../../useReadContext";
import { StarredSessionsProvider } from "../../../../../useStarredSessions";
import { SessionCard } from "../../../../SessionCard";

afterEach(cleanup);

const ready = (
	overrides?: Partial<ContextBreakdown>,
): ContextBreakdownReply => ({
	ok: true,
	breakdown: makeContextBreakdown(overrides),
});

function renderCard(
	readContext: ReadContext,
	overrides: Partial<SessionInfo> = {},
) {
	const onClick = vi.fn();
	renderWithTheme(
		<StarredSessionsProvider sessions={[]} setSessionStarred={() => {}}>
			<ReadContextContext.Provider value={readContext}>
				<SessionCard
					session={makeSessionInfo({
						id: "7",
						harness: "claude-sdk",
						usedPct: 19,
						...overrides,
					})}
					active={false}
					loading={false}
					onClick={onClick}
					onDismiss={() => {}}
					onSetAutoApprove={() => {}}
					onSetAutoAdvance={() => {}}
					onSetYolo={() => {}}
				/>
			</ReadContextContext.Provider>
		</StarredSessionsProvider>,
	);
	return { onClick };
}

const trigger = () => screen.getByLabelText("Context 19% used, show breakdown");
const popover = () => screen.findByRole("dialog", { name: "Context usage" });

describe("ContextUsageButton", () => {
	it("opens the breakdown without activating the card", async () => {
		const readContext = vi.fn(async () => ready());
		const { onClick } = renderCard(readContext);

		fireEvent.click(trigger());
		const dialog = await popover();
		expect(await within(dialog).findByText("186,551")).toBeTruthy();
		fireEvent.click(within(dialog).getByText("Messages"));

		expect(readContext).toHaveBeenCalledWith("7");
		expect(onClick).not.toHaveBeenCalled();
	});

	it("shows the window, percentage, model and compact threshold", async () => {
		renderCard(async () => ready());
		fireEvent.click(trigger());

		expect(await screen.findByText("of 1M tokens · 19%")).toBeTruthy();
		expect(screen.getByText("Opus 5.6")).toBeTruthy();
		expect(screen.getByText("Compacts at 967k")).toBeTruthy();
		expect(screen.getByTestId("context-compact-marker")).toBeTruthy();
	});

	it("drops the compact marker when auto-compact is off", async () => {
		renderCard(async () => ready({ compactsAt: undefined }));
		fireEvent.click(trigger());

		expect(await screen.findByText("Opus 5.6")).toBeTruthy();
		expect(screen.queryByText(/Compacts at/)).toBeNull();
		expect(screen.queryByTestId("context-compact-marker")).toBeNull();
	});

	it("lists categories in order with deferred tools only in the footer", async () => {
		renderCard(async () => ready());
		fireEvent.click(trigger());

		const rows = await screen.findAllByRole("listitem");
		expect(rows.map((row) => row.textContent)).toEqual([
			"Messages152,310",
			"Skills8,737",
		]);
		expect(screen.getByText("71,620")).toBeTruthy();
	});

	it("shows loading, then reads again on Refresh", async () => {
		const settle: ((reply: ContextBreakdownReply) => void)[] = [];
		renderCard(
			() =>
				new Promise((resolve) => {
					settle.push(resolve);
				}),
		);
		fireEvent.click(trigger());
		await popover();
		expect(screen.getByLabelText("Loading breakdown")).toBeTruthy();

		settle[0](ready());
		expect(await screen.findByText("186,551")).toBeTruthy();
		fireEvent.click(screen.getByLabelText("Refresh"));
		expect(screen.getByLabelText("Loading breakdown")).toBeTruthy();
		settle[1](ready({ totalTokens: 200_000 }));
		expect(await screen.findByText("200,000")).toBeTruthy();
	});

	it.each([
		["no-query", "No live context to read"],
		["read-failed", "Breakdown unavailable"],
	] as const)("says why a %s breakdown is missing", async (reason, title) => {
		renderCard(async () => ({ ok: false, reason }));
		fireEvent.click(trigger());

		expect(await screen.findByText(title)).toBeTruthy();
		expect(screen.queryByLabelText("Loading breakdown")).toBeNull();
	});

	it("is reached from the card by arrow key, and Escape returns to it", async () => {
		renderCard(async () => ready());
		const card = trigger().closest<HTMLElement>("[data-session-id]");
		if (!card) throw new Error("no card");
		card.focus();
		fireEvent.keyDown(card, { key: "ArrowRight" });
		expect(document.activeElement).toBe(trigger());

		fireEvent.click(trigger());
		fireEvent.keyDown(await popover(), { key: "Escape" });
		await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
		expect(document.activeElement).toBe(trigger());

		fireEvent.keyDown(trigger(), { key: "ArrowLeft" });
		expect(document.activeElement).toBe(card);
	});

	it.each(["claude", "codex", "codex-sdk"] as const)(
		"leaves a %s card's percentage as plain text",
		(harness) => {
			renderCard(async () => ready(), { harness });
			expect(screen.getByText("19%").closest("button")).toBe(
				document.querySelector("[data-session-id]"),
			);
			expect(screen.queryByLabelText(/show breakdown/)).toBeNull();
		},
	);
});
