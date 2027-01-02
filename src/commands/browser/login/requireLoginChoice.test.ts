import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { saveJson } from "../../../shared/loadJson";
import type { BrowserRequest } from "../../extension/browserLink/types";
import { browserNavigate } from "../browserNavigate";
import { browserTabs } from "../browserTabs";
import { requestBrowser } from "../requestBrowser";
import { createOpRunner } from "../signin/createOpRunner";

const config = vi.hoisted(() => ({ logins: {} as object | undefined }));

vi.mock("../requestBrowser", () => ({ requestBrowser: vi.fn() }));
vi.mock("../signin/createOpRunner", () => ({ createOpRunner: vi.fn() }));
vi.mock("../../../shared/loadConfig", () => ({
	loadConfig: () => ({ browser: config }),
}));

const target = { server: "http://localhost:3100", doing: "Buying a book" };
const SHOP = "https://www.shop.example/books";
const DAY_MS = 24 * 60 * 60 * 1000;

const logins = {
	books: { item: "Shop (own)", use: "Kindle books only" },
	household: { item: "Shop (household)", use: "Everything else" },
	bank: { item: "Bank", use: "Statements" },
};

describe("a site that several configured logins are for", () => {
	let sent: BrowserRequest[];
	let errors: string[];
	let websites: Record<string, string[]>;
	let locked: boolean;
	const readItem = vi.fn(async (item: string) => {
		if (locked) throw new Error("1Password is locked");
		return JSON.stringify({ urls: websites[item].map((href) => ({ href })) });
	});
	const op = async ([noun, , item]: string[]) =>
		noun === "account" ? "[]" : readItem(item);

	function relay(status: object = {}) {
		vi.mocked(requestBrowser).mockImplementation((async (
			_target: unknown,
			request: BrowserRequest,
		) => {
			if (request.op === "status")
				return { ok: true, result: { tabUrl: "", ...status } };
			sent.push(request);
			return { ok: true, result: { tabUrl: "", tabs: [] }, version: "1.2" };
		}) as unknown as typeof requestBrowser);
	}

	const open = (url: string, more = {}) =>
		browserTabs({ ...target, open: url, ...more });

	beforeEach(() => {
		vi.useFakeTimers();
		saveJson("browser-login-hosts.json", {});
		sent = [];
		errors = [];
		locked = false;
		websites = {
			"Shop (own)": ["https://www.shop.example/signin"],
			"Shop (household)": ["shop.example"],
			Bank: ["https://bank.example"],
		};
		config.logins = logins;
		readItem.mockClear();
		vi.mocked(createOpRunner).mockReturnValue(op);
		relay();
		vi.spyOn(console, "log").mockImplementation(() => {});
		vi.spyOn(console, "error").mockImplementation(
			(line) => void errors.push(String(line)),
		);
		vi.spyOn(process, "exit").mockImplementation((() => {
			throw new Error("exit");
		}) as never);
	});
	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
	});

	it.each([
		["tabs --open", () => open(SHOP)],
		["navigate", () => browserNavigate(SHOP, target)],
	])("opens nothing for %s, and lists those logins", async (_name, run) => {
		await expect(run()).rejects.toThrow("exit");
		expect(sent).toEqual([]);
		const listed = errors.join("\n");
		expect(listed).toContain("books: Kindle books only");
		expect(listed).toContain("household: Everything else");
		expect(listed).not.toContain("bank");
	});

	it("navigates in a tab that has a login", async () => {
		relay({ login: { name: "books", itemId: "a" } });
		await browserNavigate(SHOP, target);
		expect(sent).toMatchObject([{ op: "navigate", to: SHOP }]);
	});

	it("goes back without asking for a login", async () => {
		await browserNavigate("back", target);
		expect(sent).toMatchObject([{ op: "navigate", to: "back" }]);
		expect(readItem).not.toHaveBeenCalled();
	});

	it.each(["https://bank.example/", "https://other.example/"])(
		"opens %s, which at most one login is for",
		async (url) => {
			await open(url);
			expect(sent).toMatchObject([{ action: "open", to: url }]);
			expect(errors).toEqual([]);
		},
	);

	it("leaves the user's own browser alone", async () => {
		await open(SHOP, { browser: "ab12" });
		expect(sent).toHaveLength(1);
		expect(readItem).not.toHaveBeenCalled();
	});

	it.each([
		["none", undefined],
		["one", { books: logins.books }],
	])("does not ask 1Password with %s configured", async (_count, some) => {
		config.logins = some;
		await open(SHOP);
		expect(sent).toHaveLength(1);
		expect(readItem).not.toHaveBeenCalled();
	});

	it("remembers the items' websites for a day, and longer while 1Password is locked", async () => {
		await open("https://other.example/");
		await open("https://other.example/");
		expect(readItem).toHaveBeenCalledTimes(3);
		vi.advanceTimersByTime(DAY_MS);
		locked = true;
		await expect(open(SHOP)).rejects.toThrow("exit");
		expect(errors.join("\n")).toContain("household: Everything else");
	});

	it("opens the page with a warning when the websites were never read", async () => {
		locked = true;
		await open(SHOP);
		expect(sent).toHaveLength(1);
		expect(errors.join("\n")).toMatch(
			/could not read from 1Password[^]*books: Kindle books only \(1Password is locked\)/,
		);
		await open(SHOP);
		expect(readItem).toHaveBeenCalledTimes(3);
		locked = false;
		vi.advanceTimersByTime(10 * 60 * 1000);
		await expect(open(SHOP)).rejects.toThrow("exit");
	});
});
