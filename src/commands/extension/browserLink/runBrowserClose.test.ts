import { afterEach, describe, expect, it, vi } from "vitest";
import type { BrowserTab } from "./pickTargetTab";
import { runBrowserRequest } from "./runBrowserRequest";

const OPENED = 11;

function stubFirefox() {
	let tabs: BrowserTab[] = [
		{ id: 1, windowId: 1, active: false, url: "moz-extension://x/options" },
		{ id: 2, windowId: 1, active: true, url: "https://github.com/reading" },
		{ id: 3, windowId: 2, active: true, url: "https://other.example/" },
	];
	const activate = (id: number) => {
		const windowId = tabs.find((tab) => tab.id === id)?.windowId;
		tabs = tabs.map((tab) =>
			tab.windowId === windowId ? { ...tab, active: tab.id === id } : tab,
		);
	};
	const session: Record<string, unknown> = {};
	const storage = {
		session: {
			get: async (key: string) => ({ [key]: session[key] }),
			set: async (items: object) => void Object.assign(session, items),
		},
	};
	const update = vi.fn(async (id: number) => activate(id));
	const remove = vi.fn(async (id: number) => {
		tabs = tabs.filter((tab) => tab.id !== id);
	});
	const browser = {
		runtime: {
			getManifest: () => ({ version: "1.0.0" }),
			getURL: (path: string) => `moz-extension://x/${path}`,
		},
		tabs: {
			query: async () => tabs,
			create: async ({ url }: { url: string }) => {
				const tab = { id: OPENED, windowId: 1, active: true, url };
				tabs = [...tabs, tab];
				activate(OPENED);
				return tab;
			},
			update,
			remove,
		},
		storage: storage as typeof storage | undefined,
	};
	vi.stubGlobal("browser", browser);
	return { activate, browser, remove, session, update };
}

const open = () =>
	runBrowserRequest({ op: "tabs", action: "open", to: "https://a.example/" });

const close = (tabId = OPENED) =>
	runBrowserRequest({ op: "tabs", action: "close", tabId });

describe("runBrowserRequest closing a tab", () => {
	afterEach(() => vi.unstubAllGlobals());

	it("returns to the tab that was in front before closing the opened one", async () => {
		const { remove, update } = stubFirefox();
		await open();
		update.mockClear();
		await expect(close()).resolves.toMatchObject({ ok: true });
		expect(update.mock.calls).toEqual([[2, { active: true }]]);
		expect(remove).toHaveBeenCalledWith(OPENED);
		expect(update.mock.invocationCallOrder[0]).toBeLessThan(
			remove.mock.invocationCallOrder[0],
		);
	});

	it("keeps the previous tab in session storage, which outlives a suspended background page", async () => {
		const { session, update } = stubFirefox();
		await open();
		expect(Object.values(session)).toEqual([2]);
		for (const key of Object.keys(session)) delete session[key];
		update.mockClear();
		await close();
		expect(update).not.toHaveBeenCalled();
	});

	it("does not switch when the user is on another tab", async () => {
		const { activate, remove, update } = stubFirefox();
		await open();
		activate(1);
		update.mockClear();
		await close();
		expect(update).not.toHaveBeenCalled();
		expect(remove).toHaveBeenCalledWith(OPENED);
	});

	it("leaves the choice to Firefox when the previous tab has closed", async () => {
		const { remove, update } = stubFirefox();
		await open();
		await close(2);
		update.mockClear();
		await expect(close()).resolves.toMatchObject({ ok: true });
		expect(update).not.toHaveBeenCalled();
		expect(remove).toHaveBeenLastCalledWith(OPENED);
	});

	it("leaves the choice to Firefox for a tab the agent did not open", async () => {
		const { remove, update } = stubFirefox();
		await close(2);
		expect(update).not.toHaveBeenCalled();
		expect(remove).toHaveBeenCalledWith(2);
	});

	it("still opens and closes when session storage is unavailable", async () => {
		const { browser, remove, update } = stubFirefox();
		browser.storage = undefined;
		await expect(open()).resolves.toMatchObject({ ok: true });
		update.mockClear();
		await expect(close()).resolves.toMatchObject({ ok: true });
		expect(update).not.toHaveBeenCalled();
		expect(remove).toHaveBeenCalledWith(OPENED);
	});
});
