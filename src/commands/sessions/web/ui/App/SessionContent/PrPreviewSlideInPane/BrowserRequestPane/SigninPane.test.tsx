// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeSessionInfo } from "../../../../../../../../test/mothers/makeSessionInfo";
import type { BrowserRequestDetails } from "../../../../../../shared/browserRequestSchema";
import type { PrPreview } from "../../../../../../shared/SessionInfoBase";
import {
	clearClientFailures,
	getClientFailures,
} from "../../../../clientFailures/recordClientFailure";
import { PhoneBrowserRequestCard } from "../../../../PhoneShell/PhoneBrowserRequestCard";
import { BrowserRequestPane } from "../BrowserRequestPane";

const USERNAME = "sam@example.com";
const PASSWORD = "hunter2-Sup3rSecret";

const details: BrowserRequestDetails = {
	prompt: "p1",
	wants: "sign in to github.com",
	domain: "github.com",
	doing: "Checking the failed build",
	tab: "Sign in to GitHub",
	browser: "assist-agent",
	allowIn: "pane",
	signin: {
		request: "relay-1",
		host: "github.com",
		fields: ["username", "password"],
	},
};

const previewOf = (body: BrowserRequestDetails): PrPreview => ({
	requestId: "r1",
	title: "Sign in to github.com?",
	body: JSON.stringify(body),
	prNumber: null,
	kind: "browser-request",
});

function desktop(body = details, node?: string) {
	const onDecision = vi.fn();
	render(
		<BrowserRequestPane
			preview={previewOf(body)}
			session={makeSessionInfo({ id: "7", node })}
			onDecision={onDecision}
		/>,
	);
	return onDecision;
}

function phone(body = details, node?: string) {
	const onDecision = vi.fn();
	render(
		<PhoneBrowserRequestCard
			preview={previewOf(body)}
			node={node}
			keyboardOpen={false}
			onDecision={onDecision}
		/>,
	);
	return onDecision;
}

const field = (label: string) => screen.getByLabelText<HTMLInputElement>(label);
const button = (name: string) =>
	screen.getByRole<HTMLButtonElement>("button", { name });
const type = (label: string, value: string) =>
	fireEvent.change(field(label), { target: { value } });

const request = vi.fn<typeof fetch>();
const signins = () =>
	request.mock.calls.filter(([url]) =>
		String(url).startsWith("/api/browser/signin"),
	);

beforeEach(() => {
	request.mockReset().mockImplementation(async () => new Response("{}"));
	vi.stubGlobal("fetch", request);
	clearClientFailures();
});
afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

describe.each([
	["desktop pane", desktop],
	["phone card", phone],
])("a sign-in on the %s", (_name, open) => {
	it("names the site, what the agent is doing, the page and the browser", () => {
		open();
		for (const text of [
			"Sign in to github.com?",
			"Checking the failed build",
			"Page",
			"Sign in to GitHub",
			"assist-agent",
		])
			expect(screen.getByText(text)).toBeTruthy();
	});

	it("marks its fields for a password manager to fill", () => {
		open();
		expect(field("Username or email").autocomplete).toBe("username");
		expect(field("Password").autocomplete).toBe("current-password");
		expect(field("Password").type).toBe("password");
	});

	it("sends the details to the web server and never as the pane's decision", async () => {
		const onDecision = open();
		expect(button("Sign in").disabled).toBe(true);
		type("Username or email", USERNAME);
		type("Password", PASSWORD);
		fireEvent.click(button("Sign in"));
		await vi.waitFor(() => expect(signins()).toHaveLength(1));
		expect(JSON.parse(String(signins()[0][1]?.body))).toEqual({
			request: "relay-1",
			username: USERNAME,
			password: PASSWORD,
		});
		await vi.waitFor(() => expect(field("Password").value).toBe(""));
		expect(onDecision).not.toHaveBeenCalled();
	});

	it.each([
		[
			"is refused",
			async () =>
				new Response('{"error":"the tab moved, so nothing was filled"}', {
					status: 409,
				}),
			"The tab moved, so nothing was filled.",
		],
		[
			"does not arrive",
			async () => {
				throw new TypeError("Load failed");
			},
			/assist could not be reached/i,
		],
	] as [string, () => Promise<Response>, string | RegExp][])(
		"says why, and reports no value, when sending %s",
		async (_how, respond, says) => {
			request.mockImplementation(respond);
			open();
			type("Username or email", USERNAME);
			type("Password", PASSWORD);
			fireEvent.click(button("Sign in"));
			expect(await screen.findByText(says)).toBeTruthy();
			expect(button("Sign in").disabled).toBe(false);
			expect(getClientFailures()).toHaveLength(1);
			const elsewhere = request.mock.calls.filter(
				(call) => !signins().includes(call),
			);
			const reported = JSON.stringify([getClientFailures(), elsewhere]);
			expect(reported).not.toContain(PASSWORD);
			expect(reported).not.toContain(USERNAME);
		},
	);

	it("sends a linked session's details to its own node", async () => {
		open(details, "pc-windows");
		type("Username or email", USERNAME);
		type("Password", PASSWORD);
		fireEvent.click(button("Sign in"));
		await vi.waitFor(() => expect(signins()).toHaveLength(1));
		expect(signins()[0][0]).toBe("/api/browser/signin?node=pc-windows");
	});

	it.each([
		["is too old", 404, /web server on pc-windows is too old .* Update assist/],
		["is down", 502, /web server on pc-windows could not be reached/],
	])(
		"says so and lets the user try again when the linked node %s",
		async (_why, status, says) => {
			request.mockImplementation(async () => new Response(null, { status }));
			const onDecision = open(details, "pc-windows");
			type("Username or email", USERNAME);
			type("Password", PASSWORD);
			fireEvent.click(button("Sign in"));
			expect(await screen.findByText(says)).toBeTruthy();
			expect(button("Sign in").disabled).toBe(false);
			expect(onDecision).not.toHaveBeenCalled();
		},
	);

	it("declines and closes without sending what was typed", () => {
		const onDecision = open();
		type("Password", PASSWORD);
		fireEvent.click(button("Don't sign in"));
		expect(onDecision).toHaveBeenCalledWith(
			"reject",
			expect.objectContaining({ answers: { browserAnswer: "deny" } }),
		);
		expect(JSON.stringify(onDecision.mock.calls)).not.toContain(PASSWORD);
		expect(signins()).toHaveLength(0);
	});

	it("asks for a code when that is what the page shows", () => {
		open({
			...details,
			signin: { request: "relay-1", host: "github.com", fields: ["code"] },
		});
		expect(field("One-time code").autocomplete).toBe("one-time-code");
		expect(screen.queryByLabelText("Password")).toBeNull();
	});

	it("sends a code without the spaces it was typed with", async () => {
		open({
			...details,
			signin: { request: "relay-1", host: "github.com", fields: ["code"] },
		});
		type("One-time code", "492 817");
		fireEvent.click(button("Sign in"));
		await vi.waitFor(() => expect(signins()).toHaveLength(1));
		expect(JSON.parse(String(signins()[0][1]?.body))).toEqual({
			request: "relay-1",
			code: "492817",
		});
	});

	it("offers a password that the site may ask for next, which can be left empty", async () => {
		open({
			...details,
			signin: {
				request: "relay-1",
				host: "github.com",
				fields: ["username"],
				later: ["password"],
			},
		});
		expect(field("Password").autocomplete).toBe("current-password");
		expect(screen.getByText(/may ask for this next/)).toBeTruthy();
		type("Username or email", USERNAME);
		fireEvent.click(button("Sign in"));
		await vi.waitFor(() => expect(signins()).toHaveLength(1));
		expect(JSON.parse(String(signins()[0][1]?.body))).toEqual({
			request: "relay-1",
			username: USERNAME,
		});
	});

	it("says why it asks again, with empty fields", () => {
		const problem = "github.com did not accept those details.";
		open({
			...details,
			signin: {
				request: "relay-1",
				host: "github.com",
				fields: ["username", "password"],
				problem,
			},
		});
		expect(screen.getByRole("alert").textContent).toContain(problem);
		expect(field("Password").value).toBe("");
	});
});
