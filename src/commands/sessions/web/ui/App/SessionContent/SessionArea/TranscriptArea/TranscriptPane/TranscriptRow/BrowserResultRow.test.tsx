// @vitest-environment jsdom
import { ThemeProvider } from "@mui/material/styles";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeSessionInfo } from "../../../../../../../../../../test/mothers/makeSessionInfo";
import { claudeConversationReader } from "../../../../../../../../../../shared/harnessAdapters/claudeConversationReader";
import { transcriptMessages } from "../../../../../../../../shared/transcriptMessages";
import { createDesignTheme } from "../../../../../../designSystem/createDesignTheme";
import type { TranscriptMessage } from "../../../../../../types";
import { SdkTail } from "../../SdkTail";
import { TranscriptPane } from "../../TranscriptPane";

beforeEach(() => {
	Element.prototype.scrollIntoView = vi.fn();
});
afterEach(cleanup);

const output = "tab: https://x.com/\nbanner [ref_1]";
const delivered = (exitCode = 0, command = "browser read") =>
	`\`assist ${command}\` finished with exit code ${exitCode}:\n\n${output}`;

function rowsFor(sent: string, answer?: string): TranscriptMessage[] {
	const line = JSON.stringify({
		type: "user",
		timestamp: "2026-11-16T10:00:01.000Z",
		message: { role: "user", content: sent },
	});
	return transcriptMessages(
		claudeConversationReader,
		[line],
		answer
			? [{ at: "2026-11-16T10:00:00.000Z", command: "browser", text: answer }]
			: [],
	);
}

function show(
	messages: TranscriptMessage[],
	pending?: string[],
	density: "desktop" | "touch" = "desktop",
) {
	const session = makeSessionInfo({
		id: "s1",
		sdk: true,
		status: "running",
		sdkPending: pending,
	});
	return render(
		<ThemeProvider theme={createDesignTheme("dark", density)}>
			<TranscriptPane
				messages={messages}
				loading={false}
				term=""
				tail={
					<SdkTail
						session={session}
						transcript={{ sessionId: "s1", messages }}
					/>
				}
			/>
		</ThemeProvider>,
	);
}

const line = (status = "Worked") =>
	screen.getByRole("button", { name: `assist browser read ${status}` });
const shownOutput = () => document.querySelector("pre");

describe("BrowserResultRow", () => {
	it("shows the pane answer as the user's message with the result under it", () => {
		show(rowsFor(delivered(), "Allowed assist to act on x.com"));

		expect(screen.getByText("User")).toBeTruthy();
		const answer = screen.getByText("Allowed assist to act on x.com");
		expect(
			answer.compareDocumentPosition(line()) & Node.DOCUMENT_POSITION_FOLLOWING,
		).toBeTruthy();
		expect(shownOutput()).toBeNull();
	});

	it("stands alone without a User label when allowed in Firefox", () => {
		show(rowsFor(delivered()));

		expect(line()).toBeTruthy();
		expect(screen.queryByText("User")).toBeNull();
	});

	it("says Failed for any other exit code", () => {
		show(rowsFor(delivered(1)));

		expect(line("Failed").textContent).toContain("Failed");
	});

	it("shows only the answer when the user denied the request", () => {
		const answer = "Did not allow assist to act on x.com";
		show(rowsFor(delivered(1), answer));

		expect(screen.getByText(answer)).toBeTruthy();
		expect(screen.queryByRole("button", { name: /assist browser/ })).toBeNull();
	});

	it("expands to the full output and collapses again", () => {
		show(rowsFor(delivered()));
		expect(line().tagName).toBe("BUTTON");
		expect(line().getAttribute("aria-expanded")).toBe("false");

		fireEvent.click(line());
		expect(line().getAttribute("aria-expanded")).toBe("true");
		expect(shownOutput()?.textContent).toBe(output);

		fireEvent.click(line());
		expect(shownOutput()).toBeNull();
	});

	it("scrolls the output in a limited height and wraps long URLs", () => {
		show(rowsFor(delivered()));
		fireEvent.click(line());

		const style = getComputedStyle(shownOutput() as Element);
		expect(style.maxHeight).toBe("320px");
		expect(style.overflow).toBe("auto");
		expect(style.whiteSpace).toBe("pre-wrap");
		expect(style.overflowWrap).toBe("anywhere");
	});

	it("shows a pending result as the same line, expandable", () => {
		show([], [delivered()]);
		expect(screen.queryByText("User")).toBeNull();

		fireEvent.click(line());
		expect(shownOutput()?.textContent).toBe(output);
	});

	it("shows one line once recorded, even before the daemon clears it", () => {
		show(rowsFor(delivered()), [delivered()]);

		expect(line()).toBeTruthy();
	});

	it.each(["recorded", "pending"])(
		"leaves another command's %s result as a message",
		(where) => {
			const other = delivered(0, "ask");
			if (where === "recorded") show(rowsFor(other));
			else show([], [other]);

			expect(screen.getByText("User")).toBeTruthy();
			expect(screen.getByText(/finished with exit code 0/)).toBeTruthy();
			expect(screen.queryByRole("button", { name: /Worked/ })).toBeNull();
		},
	);

	describe("when searching", () => {
		const pane = (term: string, answer?: string) => (
			<ThemeProvider theme={createDesignTheme("dark")}>
				<TranscriptPane
					messages={rowsFor(delivered(), answer)}
					loading={false}
					term={term}
				/>
			</ThemeProvider>
		);
		const isOpen = () => line().getAttribute("aria-expanded") === "true";

		it.each([
			["on its own", undefined],
			["under the pane answer", "Allowed assist to act on x.com"],
		])("opens a match %s, marked and scrolled into view", (_, answer) => {
			render(pane("BANNER", answer));

			expect(isOpen()).toBe(true);
			expect(shownOutput()?.textContent).toBe(output);
			const mark = shownOutput()?.querySelector("mark");
			expect(mark?.textContent).toBe("banner");
			expect(vi.mocked(Element.prototype.scrollIntoView).mock.contexts[0]).toBe(
				mark,
			);
		});

		it("stays closed for that search once closed, and opens for a later match", () => {
			const { rerender } = render(pane("banner"));
			fireEvent.click(line());
			expect(isOpen()).toBe(false);

			rerender(pane("banner"));
			expect(isOpen()).toBe(false);

			rerender(pane("ref_1"));
			expect(isOpen()).toBe(true);
		});

		it("stays collapsed when the output does not match", () => {
			render(pane("Allowed", "Allowed assist to act on x.com"));

			expect(document.querySelector("mark")?.textContent).toBe("Allowed");
			expect(isOpen()).toBe(false);
		});
	});

	it("does not carry an opened result over to another transcript", () => {
		const pane = (messages: TranscriptMessage[]) => (
			<TranscriptPane messages={messages} loading={false} term="" />
		);
		const theme = createDesignTheme("dark");
		const { rerender } = render(pane(rowsFor(delivered())), {
			wrapper: ({ children }) => (
				<ThemeProvider theme={theme}>{children}</ThemeProvider>
			),
		});
		fireEvent.click(line());
		rerender(pane(rowsFor(`${delivered()}\nanother page`)));

		expect(shownOutput()).toBeNull();
	});

	it.each([
		["desktop", "30px"],
		["touch", "48px"],
	] as const)(
		"takes its %s height from the design system",
		(density, height) => {
			show(rowsFor(delivered()), undefined, density);

			expect(getComputedStyle(line()).minHeight).toBe(height);
		},
	);
});
