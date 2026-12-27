// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { makeSessionInfo } from "../../../../../../../test/mothers/makeSessionInfo";
import type { BrowserRequestDetails } from "../../../../../shared/browserRequestSchema";
import type { PrPreview } from "../../../../../shared/SessionInfoBase";
import { PhoneBrowserRequestCard } from "../../../PhoneShell/PhoneBrowserRequestCard";
import { ShowBrowserPromptContext } from "../../../useShowBrowserPrompt";
import { BrowserRequestPane } from "./BrowserRequestPane";

afterEach(cleanup);

const details: BrowserRequestDetails = {
	prompt: "p1",
	wants: "act on unsplash.com",
	domain: "unsplash.com",
	doing: "Reading the photo results",
	tab: "Mountain pictures | Unsplash",
	browser: "assist-agent",
	allowIn: "pane",
};

const previewOf = (fields: Partial<BrowserRequestDetails>): PrPreview => ({
	requestId: "r1",
	title: "Let assist act on unsplash.com?",
	body: JSON.stringify({ ...details, ...fields }),
	prNumber: null,
	kind: "browser-request",
});

function desktop(fields: Partial<BrowserRequestDetails> = {}) {
	const onDecision = vi.fn();
	const show = vi.fn();
	render(
		<ShowBrowserPromptContext.Provider value={show}>
			<BrowserRequestPane
				preview={previewOf(fields)}
				session={makeSessionInfo({ id: "7" })}
				onDecision={onDecision}
			/>
		</ShowBrowserPromptContext.Provider>,
	);
	return { onDecision, show };
}

function phone(fields: Partial<BrowserRequestDetails> = {}) {
	const onDecision = vi.fn();
	render(
		<PhoneBrowserRequestCard
			preview={previewOf(fields)}
			keyboardOpen={false}
			onDecision={onDecision}
		/>,
	);
	return { onDecision };
}

const click = (name: string) =>
	fireEvent.click(screen.getByRole("button", { name }));

describe.each([
	["desktop pane", desktop],
	["phone card", phone],
])("browser request on the %s", (_name, open) => {
	it("names the site, what the agent is doing, the tab and the browser", () => {
		open();
		for (const text of [
			"Let assist act on unsplash.com?",
			details.doing,
			details.tab,
			details.browser,
		])
			expect(screen.getByText(text as string)).toBeTruthy();
	});

	it.each([
		["Allow", "approve", { answers: { browserAnswer: "allow" } }],
		["Deny", "reject", { answers: { browserAnswer: "deny" } }],
		["Close without deciding", "reject", { dismissed: true }],
	])("sends %s", (button, decision, sent) => {
		const { onDecision } = open();
		click(button);
		expect(onDecision).toHaveBeenCalledWith(
			decision,
			expect.objectContaining(sent),
		);
	});

	it.each([
		["firefox", /has not given assist access to all sites/],
		["outdated", /too old to be answered from here/],
	] as const)("offers only Deny when allowIn is %s", (allowIn, why) => {
		open({ allowIn });
		expect(screen.getByText(why)).toBeTruthy();
		expect(screen.getByRole("button", { name: "Deny" })).toBeTruthy();
		expect(screen.queryByRole("button", { name: "Allow" })).toBeNull();
	});

	const script = "const photos = [];\nreturn photos.length;";

	it("says what allowing screenshots covers, not what allowing a site does", () => {
		open({ wants: "take screenshots" });
		expect(screen.getByText(/agents can take screenshots of/)).toBeTruthy();
		expect(screen.queryByText(/click, type/)).toBeNull();
	});

	it("shows the whole script and what allowing for 1 hour covers", () => {
		open({ script });
		expect(screen.getByRole("region", { name: "Script" }).textContent).toBe(
			script,
		);
		expect(
			screen.getByText(/later scripts on unsplash\.com without showing them/),
		).toBeTruthy();
		expect(screen.queryByRole("button", { name: "Allow" })).toBeNull();
	});

	it.each([
		["Don't run", "reject", "deny"],
		["Allow for 1 hour", "approve", "allow-hour"],
		["Run", "approve", "run"],
	])("sends a script's %s", (button, decision, browserAnswer) => {
		const { onDecision } = open({ script });
		click(button);
		expect(onDecision).toHaveBeenCalledWith(
			decision,
			expect.objectContaining({ answers: { browserAnswer } }),
		);
	});

	it("offers only Don't run for a script in an outdated extension", () => {
		open({ script, allowIn: "outdated" });
		expect(screen.getByRole("button", { name: "Don't run" })).toBeTruthy();
		for (const name of ["Run", "Allow for 1 hour"])
			expect(screen.queryByRole("button", { name })).toBeNull();
	});
});

describe("Show in Firefox", () => {
	it("shows this request's own prompt from the desktop pane", () => {
		const { show, onDecision } = desktop();
		click("Show in Firefox");
		expect(show).toHaveBeenCalledWith("7", "p1");
		expect(onDecision).not.toHaveBeenCalled();
	});

	it("is not offered on the phone", () => {
		phone();
		expect(
			screen.queryByRole("button", { name: "Show in Firefox" }),
		).toBeNull();
	});
});
