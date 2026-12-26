import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BrowserRequest } from "../../extension/browserLink/types";
import { requestBrowser } from "../requestBrowser";
import { createOpRunner } from "../signin/createOpRunner";
import { browserLogins } from "./browserLogins";
import { browserLoginsRemove } from "./browserLoginsRemove";

const config = vi.hoisted(() => ({ logins: {} as object | undefined }));

vi.mock("../requestBrowser", () => ({ requestBrowser: vi.fn() }));
vi.mock("../signin/createOpRunner", () => ({ createOpRunner: vi.fn() }));
vi.mock("../../../shared/loadConfig", () => ({
	loadConfig: () => ({ browser: config }),
}));

const target = { server: "http://localhost:3100" };
const ITEMS: Record<string, string> = {
	"Portal (admin)": "item-a",
	"Portal (read-only)": "item-b",
};
const container = (n: number, name: string, itemId: string) => ({
	cookieStoreId: `firefox-container-${n}`,
	name,
	itemId,
});
const ADMIN = container(6, "admin", "item-a");
const OTHER_REPO_ADMIN = container(7, "admin", "item-x");
const OLD = container(8, "old", "item-y");

describe("browser logins", () => {
	const sent: BrowserRequest[] = [];
	const output: string[] = [];
	const op = vi.fn(async ([, , item]: string[]) => {
		if (!ITEMS[item]) throw new Error(`no item ${item}`);
		return JSON.stringify({ id: ITEMS[item] });
	});

	function relay(containers: unknown) {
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

	const removed = () =>
		sent.flatMap((r) =>
			r.op === "tabs" && r.action === "remove-login" ? [r.cookieStoreId] : [],
		);

	beforeEach(() => {
		sent.length = 0;
		output.length = 0;
		op.mockClear();
		config.logins = {
			admin: { item: "Portal (admin)", use: "Admin tasks" },
			viewer: { item: "Portal (read-only)", use: "What a user sees" },
		};
		vi.mocked(createOpRunner).mockReturnValue(op);
		relay([OTHER_REPO_ADMIN, ADMIN, OLD]);
		const print = (line: unknown) => void output.push(String(line));
		vi.spyOn(console, "log").mockImplementation(print);
		vi.spyOn(console, "error").mockImplementation(print);
		vi.spyOn(process, "exit").mockImplementation((() => {
			throw new Error("exit");
		}) as never);
	});
	afterEach(() => vi.restoreAllMocks());

	it("lists each login with its item's container, then the other containers", async () => {
		await browserLogins(target);
		expect(output.join("\n")).toBe(`admin
  item: Portal (admin)
  use: Admin tasks
  container: firefox-container-6
viewer
  item: Portal (read-only)
  use: What a user sees
  container: none yet

containers not matched to a login configured here (another repo's, or no longer configured):
  firefox-container-7 "admin" (1Password item item-x)
  firefox-container-8 "old" (1Password item item-y)`);
	});

	it("does not ask 1Password when there are no containers", async () => {
		relay([]);
		await browserLogins(target);
		expect(op).not.toHaveBeenCalled();
		expect(output.join("\n")).toContain("container: none yet");
	});

	it("still lists the logins when 1Password cannot find an item", async () => {
		config.logins = { gone: { item: "Deleted", use: "Nothing" } };
		await browserLogins(target);
		expect(output.join("\n")).toContain("container: unknown: no item Deleted");
	});

	it.each([true, false, undefined])(
		"says to update an extension that reports containers as %s",
		async (containers) => {
			relay(containers);
			await expect(browserLogins(target)).rejects.toThrow("exit");
			await expect(browserLoginsRemove("admin", target)).rejects.toThrow(
				"exit",
			);
			expect(output.join("\n")).toMatch(/v1\.2\) cannot list containers yet/);
			expect(removed()).toEqual([]);
		},
	);

	it.each([
		["a configured login, not another repo's of that name", "admin", ADMIN],
		["a login no longer in config", "old", OLD],
		["a container by ID", "firefox-container-7", OTHER_REPO_ADMIN],
	])("removes %s", async (_case, name, expected) => {
		await browserLoginsRemove(name, target);
		expect(removed()).toEqual([expected.cookieStoreId]);
	});

	it.each([
		["a login with no container", "viewer", /has no container/],
		["an unknown name", "amdin", /no login or container "amdin"/],
	])("removes nothing for %s", async (_case, name, message) => {
		await expect(browserLoginsRemove(name, target)).rejects.toThrow("exit");
		expect(output.join("\n")).toMatch(message);
		expect(removed()).toEqual([]);
	});

	it("asks for an ID when several containers have the name", async () => {
		config.logins = undefined;
		await expect(browserLoginsRemove("admin", target)).rejects.toThrow("exit");
		expect(output.join("\n")).toMatch(/firefox-container-7[^]*container-6/);
		expect(removed()).toEqual([]);
	});

	it("removes nothing when the login's item cannot be read", async () => {
		config.logins = { admin: { item: "Deleted", use: "Nothing" } };
		await expect(browserLoginsRemove("admin", target)).rejects.toThrow("exit");
		expect(output.join("\n")).toMatch(/no item Deleted; to remove/);
		expect(removed()).toEqual([]);
	});
});
