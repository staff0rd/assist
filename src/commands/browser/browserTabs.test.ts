import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BrowserRequest } from "../extension/browserLink/types";
import { browserTabs } from "./browserTabs";
import { requestBrowser } from "./requestBrowser";
import { createOpRunner } from "./signin/createOpRunner";

const config = vi.hoisted(() => ({ logins: {} as object | undefined }));

vi.mock("./requestBrowser", () => ({ requestBrowser: vi.fn() }));
vi.mock("./signin/createOpRunner", () => ({ createOpRunner: vi.fn() }));
vi.mock("../../shared/loadConfig", () => ({
	loadConfig: () => ({ browser: config }),
}));

const options = {
	open: "https://portal.example/",
	server: "http://localhost:3100",
	doing: "Checking users",
};

describe("browserTabs --login", () => {
	const sent: BrowserRequest[] = [];
	const errors: string[] = [];
	const op = vi.fn(async (_args: string[]) => JSON.stringify({ id: "item-a" }));

	function relay(containers?: boolean) {
		vi.mocked(requestBrowser).mockImplementation((async (
			_target: unknown,
			request: BrowserRequest,
		) => {
			sent.push(request);
			return {
				ok: true,
				result: { tabUrl: "", tabs: [], containers },
				version: "1.2",
			};
		}) as unknown as typeof requestBrowser);
	}

	const opened = () =>
		sent.filter((r) => r.op === "tabs" && r.action !== "list");

	beforeEach(() => {
		sent.length = 0;
		errors.length = 0;
		op.mockClear();
		config.logins = {
			admin: { item: "Portal (admin)", use: "Admin tasks" },
			viewer: { item: "Portal (read-only)", use: "What a user sees" },
		};
		vi.mocked(createOpRunner).mockReturnValue(op);
		relay(true);
		vi.spyOn(console, "log").mockImplementation(() => {});
		vi.spyOn(console, "error").mockImplementation(
			(line) => void errors.push(String(line)),
		);
		vi.spyOn(process, "exit").mockImplementation((() => {
			throw new Error("exit");
		}) as never);
	});
	afterEach(() => vi.restoreAllMocks());

	it("opens the tab as the login's 1Password item, without revealing its values", async () => {
		await browserTabs({ ...options, login: "admin" });
		expect(op.mock.calls).toEqual([
			[["item", "get", "Portal (admin)", "--format", "json"]],
		]);
		expect(opened()).toEqual([
			{
				op: "tabs",
				action: "open-login",
				to: options.open,
				login: { name: "admin", itemId: "item-a" },
				doing: options.doing,
			},
		]);
	});

	it("opens a plain tab without --login", async () => {
		await browserTabs(options);
		expect(sent).toMatchObject([{ op: "tabs", action: "open" }]);
		expect(op).not.toHaveBeenCalled();
	});

	it.each([
		["an unknown login", { login: "amdin" }, /admin, viewer/],
		["an inherited key", { login: "toString" }, /admin, viewer/],
		["--browser", { login: "admin", browser: "ab12" }, /agent profile/],
		["no --open", { login: "admin", open: undefined }, /needs --open/],
	])("opens nothing for %s", async (_case, given, message) => {
		await expect(browserTabs({ ...options, ...given })).rejects.toThrow("exit");
		expect(errors.join("\n")).toMatch(message);
		expect(sent).toEqual([]);
	});

	it("says when no logins are configured", async () => {
		config.logins = undefined;
		await expect(browserTabs({ ...options, login: "admin" })).rejects.toThrow(
			"exit",
		);
		expect(errors.join("\n")).toMatch(/none configured/);
	});

	it.each([undefined, false])(
		"opens nothing when the extension reports containers as %s",
		async (containers) => {
			relay(containers);
			await expect(browserTabs({ ...options, login: "admin" })).rejects.toThrow(
				"exit",
			);
			expect(errors.join("\n")).toMatch(/v1\.2\) cannot use containers yet/);
			expect(opened()).toEqual([]);
			expect(op).not.toHaveBeenCalled();
		},
	);
});
