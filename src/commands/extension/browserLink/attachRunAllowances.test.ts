// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { formatLocalTime } from "../../../shared/formatLocalTime";
import { attachRunAllowances } from "./attachRunAllowances";
import { storedRunAllowances } from "./storedRunAllowances";
import { storeRunAllowance } from "./storeRunAllowance";
import { RUN_ALLOWANCE_MS, RUN_ALLOWANCES_KEY } from "./types";

const START = new Date("2026-12-22T03:00:00Z").getTime();

function stubBrowser(allowances: Record<string, number>) {
	const stored: Record<string, unknown> = { [RUN_ALLOWANCES_KEY]: allowances };
	const listeners: ((changes: Record<string, unknown>) => void)[] = [];
	vi.stubGlobal("browser", {
		runtime: {},
		tabs: {},
		storage: {
			onChanged: {
				addListener: (listener: (typeof listeners)[number]) =>
					listeners.push(listener),
			},
			local: {
				get: async (key: string) => ({ [key]: stored[key] }),
				set: async (items: Record<string, unknown>) => {
					Object.assign(stored, items);
					for (const listener of listeners) listener(items);
				},
			},
		},
	});
}

const rows = () =>
	[...document.querySelectorAll("[data-allowances] li")].map(
		(li) => li.textContent,
	);
const row = (host: string, endsAt: number) =>
	`${host}Until ${formatLocalTime(endsAt)}End now`;
const emptyHidden = () =>
	document.querySelector<HTMLElement>("[data-allowances-empty]")?.hidden;

describe("attachRunAllowances", () => {
	beforeEach(() => {
		vi.useFakeTimers({ now: START });
		document.body.innerHTML =
			"<ul data-allowances></ul><p data-allowances-empty hidden>None.</p>";
	});
	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it("lists current allowances with their end times, not ended ones", async () => {
		stubBrowser({
			"uat.example.com": START + 2000,
			"localhost:3000": START + 1000,
			"old.example.com": START,
		});
		await attachRunAllowances();
		expect(rows()).toEqual([
			row("localhost:3000", START + 1000),
			row("uat.example.com", START + 2000),
		]);
		expect(emptyHidden()).toBe(true);
	});

	it("shows the empty state when no site is allowed", async () => {
		stubBrowser({});
		await attachRunAllowances();
		expect(rows()).toEqual([]);
		expect(emptyHidden()).toBe(false);
	});

	it("ends only the chosen host's allowance on End now", async () => {
		stubBrowser({
			"a.example.com": START + 1000,
			"b.example.com": START + 2000,
		});
		await attachRunAllowances();
		document
			.querySelector<HTMLButtonElement>(
				'[aria-label="End scripts allowance for a.example.com"]',
			)
			?.click();
		await vi.advanceTimersByTimeAsync(0);
		expect(rows()).toEqual([row("b.example.com", START + 2000)]);
		expect(await storedRunAllowances()).toEqual([
			{ host: "b.example.com", endsAt: START + 2000 },
		]);
	});

	it("drops an allowance when its hour is up", async () => {
		stubBrowser({ "a.example.com": START + RUN_ALLOWANCE_MS });
		await attachRunAllowances();
		await vi.advanceTimersByTimeAsync(RUN_ALLOWANCE_MS - 1);
		expect(rows()).toHaveLength(1);
		await vi.advanceTimersByTimeAsync(1);
		expect(rows()).toEqual([]);
		expect(emptyHidden()).toBe(false);
	});

	it("shows an allowance given while the page is open", async () => {
		stubBrowser({});
		await attachRunAllowances();
		await storeRunAllowance("a.example.com");
		await vi.advanceTimersByTimeAsync(0);
		expect(rows()).toEqual([row("a.example.com", START + RUN_ALLOWANCE_MS)]);
	});
});
