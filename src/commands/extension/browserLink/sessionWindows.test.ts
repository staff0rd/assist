import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BrowserTab } from "./pickTargetTab";
import { runBrowserRequest } from "./runBrowserRequest";
import type { BrowserReply, BrowserRequest, WindowOwner } from "./types";

type Tab = BrowserTab & { id: number; windowId: number; url: string };

const CLAIM_PAGE = "http://assist.example/browser/agent";

function stubFirefox() {
	let tabs: Tab[] = [
		{ id: 1, windowId: 1, active: true, url: CLAIM_PAGE, lastAccessed: 999 },
	];
	let nextId = 10;
	const add = (windowId: number, url: string) => {
		const tab = { id: nextId++, windowId, active: true, url };
		tabs = tabs.map((t) =>
			t.windowId === windowId ? { ...t, active: false } : t,
		);
		tabs.push(tab);
		return tab;
	};
	const session: Record<string, unknown> = {};
	const createWindow = vi.fn(
		async ({ url }: { url: string; focused?: boolean }) => {
			const id = nextId++;
			return { id, tabs: [add(id, url)] };
		},
	);
	const openOptionsPage = vi.fn(async () => void add(1, "moz-extension://x/o"));
	vi.stubGlobal("browser", {
		runtime: {
			getManifest: () => ({ version: "1.0.0" }),
			getURL: (path: string) => `moz-extension://x/${path}`,
			openOptionsPage,
		},
		tabs: {
			query: async ({ windowId }: { windowId?: number }) =>
				tabs.filter((t) => windowId === undefined || t.windowId === windowId),
			get: async (id: number) => ({
				...tabs.find((t) => t.id === id),
				status: "complete",
			}),
			create: async ({
				url,
				windowId = 1,
			}: {
				url: string;
				windowId: number;
			}) => add(windowId, url),
			update: async (id: number, props: { url?: string; active?: boolean }) => {
				const tab = tabs.find((t) => t.id === id);
				tabs = tabs.map((t) => {
					if (t.id === id) return { ...t, ...props };
					return props.active && t.windowId === tab?.windowId
						? { ...t, active: false }
						: t;
				});
			},
			remove: async (id: number) => {
				tabs = tabs.filter((t) => t.id !== id);
			},
			sendMessage: async () => ({ running: true, result: { html: "" } }),
		},
		windows: {
			getLastFocused: async () => ({ id: 1 }),
			create: createWindow,
		},
		permissions: {
			contains: async () => false,
			getAll: async () => ({ origins: [] }),
		},
		storage: {
			session: {
				get: async (key: string) => ({ [key]: session[key] }),
				set: async (items: object) => void Object.assign(session, items),
			},
		},
	});
	return {
		tabs: () => tabs,
		closeWindow: (id: number) => {
			tabs = tabs.filter((t) => t.windowId !== id);
		},
		createWindow,
		openOptionsPage,
	};
}

const first: WindowOwner = { session: "88-1" };
const second: WindowOwner = { session: "88-2" };
const noSession: WindowOwner = {};

async function run(
	owner: WindowOwner | undefined,
	request: BrowserRequest,
): Promise<BrowserReply<"tabs">> {
	const reply = runBrowserRequest(request, { owner });
	await vi.advanceTimersByTimeAsync(1_000);
	return (await reply) as BrowserReply<"tabs">;
}

async function open(owner: WindowOwner | undefined, page: string) {
	const reply = await run(owner, {
		op: "tabs",
		action: "open",
		to: `https://github.com/${page}`,
	});
	if (!reply.ok) throw new Error(reply.error);
	return reply.result.tabs[0] as Tab;
}

async function listed(owner: WindowOwner | undefined): Promise<string[]> {
	const reply = await run(owner, { op: "tabs", action: "list" });
	if (!reply.ok) throw new Error(reply.error);
	return reply.result.tabs.map(
		({ url }) => String(url).split("/").at(-1) ?? "",
	);
}

describe("session windows", () => {
	let firefox: ReturnType<typeof stubFirefox>;
	beforeEach(() => {
		vi.useFakeTimers();
		firefox = stubFirefox();
	});
	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it("gives two sessions a window each, opened without taking focus, and lists only their own tabs", async () => {
		const a = await open(first, "a1");
		const b = await open(second, "b1");
		const a2 = await open(first, "a2");
		expect(b.windowId).not.toBe(a.windowId);
		expect(a2.windowId).toBe(a.windowId);
		expect(firefox.createWindow.mock.calls).toEqual([
			[{ url: "https://github.com/a1", focused: false }],
			[{ url: "https://github.com/b1", focused: false }],
		]);
		expect(await listed(first)).toEqual(["a1", "a2"]);
		expect(await listed(second)).toEqual(["b1"]);
	});

	it("starts in the window assist browser open left on its own page, then opens others", async () => {
		await run(undefined, {
			op: "navigate",
			to: `${CLAIM_PAGE}?code=c0de`,
		});
		const a = await open(first, "a1");
		const b = await open(second, "b1");
		expect(a.windowId).toBe(1);
		expect(b.windowId).not.toBe(1);
		expect(firefox.createWindow).toHaveBeenCalledOnce();
		expect(await listed(first)).toEqual(["a1"]);
	});

	it("says which raises are for a window that has just opened", async () => {
		const raiseWindow = vi.fn(async () => undefined);
		for (const page of ["a1", "a2"]) {
			const to = `https://github.com/${page}`;
			const request: BrowserRequest = { op: "tabs", action: "open", to };
			await runBrowserRequest(request, { owner: first, raiseWindow });
		}
		expect(raiseWindow.mock.calls).toMatchObject([
			[{ opened: true }],
			[{ opened: false }],
		]);
	});

	it("says when it is about to open a window, but not a tab", async () => {
		const beforeOpening = vi.fn(async () => {
			expect(firefox.createWindow).not.toHaveBeenCalled();
		});
		for (const page of ["a1", "a2"]) {
			const to = `https://github.com/${page}`;
			const request: BrowserRequest = { op: "tabs", action: "open", to };
			await runBrowserRequest(request, { owner: first, beforeOpening });
		}
		expect(beforeOpening).toHaveBeenCalledOnce();
		expect(firefox.createWindow).toHaveBeenCalledOnce();
	});

	it("opens one window for a session's first two commands at once", async () => {
		await Promise.all([open(first, "a1"), open(first, "a2")]);
		expect(firefox.createWindow).toHaveBeenCalledOnce();
		expect(await listed(first)).toEqual(["a1", "a2"]);
	});

	it("targets the session's own active tab, whichever window is focused", async () => {
		await open(first, "a1");
		await open(second, "b1");
		await expect(run(first, { op: "snapshot" })).resolves.toMatchObject({
			result: { tabUrl: "https://github.com/a1" },
		});
	});

	it("does not find, focus or close another session's tabs", async () => {
		await open(first, "a1");
		const b1 = await open(second, "b1");
		await open(second, "b2");
		const before = firefox.tabs();
		for (const request of [
			{ op: "snapshot", url: "b1" },
			{ op: "tabs", action: "focus", tabId: b1.id },
			{ op: "tabs", action: "close", tabId: b1.id },
		] as BrowserRequest[])
			await expect(run(first, request)).resolves.toMatchObject({
				ok: false,
				error: expect.stringContaining("in this session's window"),
			});
		expect(firefox.tabs()).toEqual(before);
	});

	it("reaches every window when the command names its browser", async () => {
		const a1 = await open(first, "a1");
		await open(second, "b1");
		expect(await listed(undefined)).toEqual(["agent", "a1", "b1"]);
		await run(undefined, { op: "tabs", action: "close", tabId: a1.id });
		expect(await listed(undefined)).toEqual(["agent", "b1"]);
	});

	it("shares one window between commands run outside a session", async () => {
		await open(first, "a1");
		const x = await open(noSession, "x1");
		const y = await open(noSession, "x2");
		expect(y.windowId).toBe(x.windowId);
		expect(await listed(noSession)).toEqual(["x1", "x2"]);
		expect(await listed(first)).toEqual(["a1"]);
	});

	it("opens a new window after the user closes the session's", async () => {
		const a1 = await open(first, "a1");
		await open(second, "b1");
		firefox.closeWindow(a1.windowId);
		await expect(run(first, { op: "snapshot" })).resolves.toMatchObject({
			ok: false,
			error: expect.stringContaining("assist browser tabs --open"),
		});
		const a2 = await open(first, "a2");
		expect(a2.windowId).not.toBe(a1.windowId);
		expect(await listed(first)).toEqual(["a2"]);
		expect(await listed(second)).toEqual(["b1"]);
	});

	it("reports no window, and leaves other windows alone, before the session opens one", async () => {
		await expect(run(first, { op: "status" })).resolves.toEqual({
			ok: true,
			result: {
				tabUrl: "",
				contentScript: false,
				noWindow: true,
				allSites: false,
				screenshotsFollowSite: true,
				signinForm: true,
				signinSteps: true,
			},
		});
		expect(await listed(first)).toEqual([]);
		expect(firefox.createWindow).not.toHaveBeenCalled();
	});

	it("opens the session's window when it navigates first", async () => {
		const to = "https://github.com/a1";
		await expect(run(first, { op: "navigate", to })).resolves.toEqual({
			ok: true,
			result: { tabUrl: to },
		});
		expect(await listed(first)).toEqual(["a1"]);
		expect(firefox.tabs()[0]?.url).toBe(CLAIM_PAGE);
	});

	it.each([
		{ op: "navigate", to: "back" },
		{ op: "navigate", to: "https://github.com/a1", url: "missing" },
	] as BrowserRequest[])("opens no window for %j", async (request) => {
		await expect(run(first, request)).resolves.toMatchObject({ ok: false });
		expect(firefox.createWindow).not.toHaveBeenCalled();
	});

	it("opens the options page a script needs in the session's window", async () => {
		await open(first, "a1");
		await run(first, { op: "run", code: "return 1" });
		expect(firefox.openOptionsPage).not.toHaveBeenCalled();
		expect(await listed(first)).toEqual(["a1", "options.html"]);
	});
});
