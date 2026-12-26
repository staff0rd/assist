import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BrowserTab } from "./pickTargetTab";
import { runBrowserRequest } from "./runBrowserRequest";
import type { BrowserReply, TabLogin } from "./types";

const SITE = "https://portal.example/";
const LAUNCH_PAGE = "http://assist.example/browser/agent?code=c0de";
const owner = { session: "88-1" };
const admin: TabLogin = { name: "admin", itemId: "item-a" };
const viewer: TabLogin = { name: "viewer", itemId: "item-b" };

type Page = { url: string; windowId?: number; cookieStoreId?: string };

function storageArea() {
	const items: Record<string, unknown> = {};
	return {
		get: async (key: string) => ({ [key]: items[key] }),
		set: async (added: object) => void Object.assign(items, added),
	};
}

function stubFirefox({ canContain = true, launchPage = false } = {}) {
	let nextId = 10;
	let tabs: BrowserTab[] = launchPage
		? [{ id: 1, windowId: 1, active: true, url: LAUNCH_PAGE }]
		: [];
	let containers: { cookieStoreId: string; name: string }[] = [];
	const add = ({
		url,
		windowId = 1,
		cookieStoreId = "firefox-default",
	}: Page) => {
		const tab = { id: nextId++, windowId, active: true, url, cookieStoreId };
		tabs = tabs.map((t) =>
			t.windowId === windowId ? { ...t, active: false } : t,
		);
		tabs.push(tab);
		return tab;
	};
	let openAtRemoval: (string | undefined)[] = [];
	const stores = () => tabs.map((tab) => tab.cookieStoreId);
	const local = storageArea();
	const restart = () => {
		tabs = [];
		vi.stubGlobal("browser", {
			runtime: {
				getManifest: () => ({ version: "1.0.0" }),
				getURL: (path: string) => `moz-extension://x/${path}`,
			},
			tabs: {
				query: async ({ windowId }: { windowId?: number }) =>
					tabs.filter((t) => windowId === undefined || t.windowId === windowId),
				create: async (page: Page) => add(page),
				remove: async (id: number) => {
					tabs = tabs.filter((t) => t.id !== id);
				},
				sendMessage: async () => undefined,
			},
			windows: {
				getLastFocused: async () => ({}),
				create: async (page: Page) => {
					const id = nextId++;
					return { id, tabs: [add({ ...page, windowId: id })] };
				},
			},
			permissions: {
				contains: async () => false,
				getAll: async () => ({ origins: [] }),
			},
			storage: { local, session: storageArea() },
			contextualIdentities: canContain
				? {
						query: async () => containers,
						create: async ({ name }: { name: string }) => {
							const container = {
								name,
								cookieStoreId: `firefox-container-${nextId++}`,
							};
							containers.push(container);
							return container;
						},
						remove: async (id: string) => {
							openAtRemoval = stores();
							containers = containers.filter((c) => c.cookieStoreId !== id);
						},
					}
				: undefined,
		});
	};
	const launched = tabs;
	restart();
	tabs = launched;
	return {
		tabs: () => tabs,
		containers: () => containers,
		openAtRemoval: () => openAtRemoval,
		removeContainers: () => {
			containers = [];
		},
		restart,
	};
}

async function openAs(login: TabLogin, as = owner) {
	const reply = (await runBrowserRequest(
		{ op: "tabs", action: "open-login", to: SITE, login },
		{ owner: as },
	)) as BrowserReply<"tabs">;
	if (!reply.ok) throw new Error(reply.error);
	return reply.result.tabs[0];
}

describe("login containers", () => {
	beforeEach(() => void vi.useFakeTimers());
	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	const stores = (firefox: ReturnType<typeof stubFirefox>) =>
		firefox.tabs().map((tab) => tab.cookieStoreId);

	it("opens each login in its own container, reused after a restart", async () => {
		const firefox = stubFirefox();
		await openAs(admin);
		await openAs(viewer);
		await openAs(admin);
		const [a, b, a2] = stores(firefox);
		expect(a).toMatch(/^firefox-container-/);
		expect(b).not.toBe(a);
		expect(a2).toBe(a);
		expect(firefox.containers().map(({ name }) => name)).toEqual([
			"admin",
			"viewer",
		]);
		firefox.restart();
		await openAs(viewer);
		expect(stores(firefox)).toEqual([b]);
	});

	it("goes by the 1Password item, not the login's name", async () => {
		const firefox = stubFirefox();
		await openAs(admin);
		await openAs({ ...admin, itemId: "another-repos-item" });
		await openAs({ ...admin, name: "renamed" });
		const [a, other, renamed] = stores(firefox);
		expect(other).not.toBe(a);
		expect(renamed).toBe(a);
	});

	it("creates one container for a login opened twice at once", async () => {
		const firefox = stubFirefox();
		await Promise.all([openAs(admin), openAs(admin)]);
		expect(firefox.containers()).toHaveLength(1);
	});

	it("creates the container again after the user deletes it", async () => {
		const firefox = stubFirefox();
		await openAs(admin);
		firefox.removeContainers();
		await openAs(admin);
		const [a, again] = stores(firefox);
		expect(again).not.toBe(a);
	});

	it("replaces the agent profile's launch page, which is in no container", async () => {
		const firefox = stubFirefox({ launchPage: true });
		await openAs(admin);
		expect(firefox.tabs()).toMatchObject([
			{
				url: SITE,
				windowId: 1,
				cookieStoreId: firefox.containers()[0]?.cookieStoreId,
			},
		]);
	});

	it("names the login in the tab list and the tab's status", async () => {
		stubFirefox();
		await openAs(admin);
		await expect(
			runBrowserRequest({ op: "tabs", action: "list" }, { owner }),
		).resolves.toMatchObject({
			result: {
				containers: [{ ...admin, cookieStoreId: expect.any(String) }],
				tabs: [{ login: "admin" }],
			},
		});
		await expect(
			runBrowserRequest({ op: "status" }, { owner }),
		).resolves.toMatchObject({ result: { login: admin } });
	});

	const removeLogin = (cookieStoreId = "") =>
		runBrowserRequest(
			{ op: "tabs", action: "remove-login", cookieStoreId },
			{ owner },
		);

	it("removes one login's container, closing its tabs in every window first", async () => {
		const firefox = stubFirefox();
		await openAs(admin);
		await openAs(viewer);
		await openAs(admin, { session: "99-1" });
		const [a, b] = stores(firefox);
		await expect(removeLogin(a)).resolves.toMatchObject({
			ok: true,
			result: { tabs: [{ url: SITE }, { url: SITE }] },
		});
		expect(firefox.openAtRemoval()).toEqual([b]);
		expect(firefox.containers()).toMatchObject([{ cookieStoreId: b }]);
		await openAs(admin);
		expect(stores(firefox)).not.toContain(a);
	});

	it("leaves a tab open, so that Firefox does not quit before the removal", async () => {
		const firefox = stubFirefox();
		await openAs(admin);
		await removeLogin(stores(firefox)[0]);
		expect(firefox.openAtRemoval()).toEqual(["firefox-default"]);
		expect(firefox.containers()).toEqual([]);
	});

	it("removes no container that is not a login's", async () => {
		const firefox = stubFirefox();
		await openAs(admin);
		await expect(removeLogin("firefox-container-1")).resolves.toEqual({
			ok: false,
			error:
				"could not remove the container: no login has the container firefox-container-1",
		});
		expect(firefox.containers()).toHaveLength(1);
	});

	it("leaves out a container the user deleted", async () => {
		const firefox = stubFirefox();
		await openAs(admin);
		firefox.removeContainers();
		await expect(
			runBrowserRequest({ op: "tabs", action: "list" }, { owner }),
		).resolves.toMatchObject({ result: { containers: [] } });
	});

	it("opens nothing when the extension may not use containers", async () => {
		const firefox = stubFirefox({ canContain: false });
		await expect(openAs(admin)).rejects.toThrow(
			/not allowed to use containers/,
		);
		expect(firefox.tabs()).toEqual([]);
		await expect(
			runBrowserRequest({ op: "tabs", action: "list" }, { owner }),
		).resolves.toMatchObject({ result: { containers: false } });
	});
});
