import { afterEach, describe, expect, it, vi } from "vitest";
import { runBrowserRequest } from "../browserLink/runBrowserRequest";
import { listenForSiteGrants } from "./listenForSiteGrants";

const amazon = {
	id: 7,
	windowId: 1,
	active: true,
	url: "https://www.amazon.com/dp/1",
};

type Listener = (message: unknown) => unknown;

function stubBrowser(
	origins: string[],
	siteGrants: Record<string, number> = {},
	url = amazon.url,
) {
	const stored: Record<string, unknown> = { siteGrants };
	const revoked: ((change: { origins: string[] }) => void)[] = [];
	const listeners: Listener[] = [];
	const removed: ((id: number) => void)[] = [];
	const executeScript = vi.fn().mockResolvedValue([]);
	const create = vi.fn().mockResolvedValue({ id: 99 });
	const remove = vi.fn().mockResolvedValue(undefined);
	const browser = {
		runtime: {
			getManifest: () => ({ version: "1.0.0" }),
			getURL: (path: string) => `moz-extension://x/${path}`,
			onMessage: { addListener: (l: Listener) => listeners.push(l) },
		},
		tabs: {
			query: async () => [{ ...amazon, url }],
			sendMessage: vi.fn().mockResolvedValue({
				running: true,
				result: { lines: ["t"], truncated: false, frames: [] },
			}),
		},
		windows: {
			getLastFocused: async () => ({ id: 1 }),
			create,
			remove,
			onRemoved: { addListener: (l: (id: number) => void) => removed.push(l) },
		},
		permissions: {
			contains: async () => false,
			getAll: async () => ({ origins }),
			onRemoved: {
				addListener: (l: (change: { origins: string[] }) => void) =>
					revoked.push(l),
			},
		},
		storage: {
			local: {
				get: async (key: string) => ({ [key]: stored[key] }),
				set: async (items: Record<string, unknown>) =>
					Object.assign(stored, items),
			},
		},
		scripting: { executeScript },
	};
	vi.stubGlobal("browser", browser);
	listenForSiteGrants(browser as never);
	const grantId = () =>
		new URL(
			create.mock.calls[0][0].url.replace("moz-extension://x/", "https://x/"),
		).searchParams.get("id");
	const answer = (allowed: boolean) =>
		listeners.forEach((l) =>
			l({ type: "assist-site-grant", id: grantId(), allowed }),
		);
	return {
		executeScript,
		create,
		remove,
		answer,
		stored,
		revoke: (origin: string) =>
			revoked.forEach((l) => l({ origins: [origin] })),
		closeWindow: () => removed.forEach((l) => l(99)),
	};
}

const read = () => runBrowserRequest({ op: "read" });

async function untilWindowOpens(create: ReturnType<typeof vi.fn>) {
	await vi.waitFor(() => expect(create).toHaveBeenCalled());
}

describe("site grants", () => {
	afterEach(() => vi.unstubAllGlobals());

	it("injects the browse script into a granted site and reads it with no window", async () => {
		const { executeScript, create } = stubBrowser(["https://*.amazon.com/*"]);
		await expect(read()).resolves.toEqual({
			ok: true,
			result: { tabUrl: amazon.url, tree: "t" },
		});
		expect(create).not.toHaveBeenCalled();
		expect(executeScript).toHaveBeenCalledWith({
			target: { tabId: 7 },
			files: ["browse.js"],
		});
	});

	it("opens the grant window for an ungranted site and reads it after Allow", async () => {
		const { executeScript, create, remove, answer } = stubBrowser([]);
		const reply = read();
		await untilWindowOpens(create);
		expect(create.mock.calls[0][0]).toMatchObject({
			url: expect.stringMatching(
				/^moz-extension:\/\/x\/grant\.html\?domain=amazon\.com&id=/,
			),
			type: "popup",
		});
		answer(true);
		await expect(reply).resolves.toMatchObject({ ok: true });
		expect(executeScript).toHaveBeenCalled();
		expect(remove).toHaveBeenCalledWith(99);
	});

	it("fails naming the domain when the user denies or closes the window", async () => {
		const denied = stubBrowser([]);
		const reply = read();
		await untilWindowOpens(denied.create);
		denied.answer(false);
		await expect(reply).resolves.toEqual({
			ok: false,
			tabUrl: amazon.url,
			error: "assist was not allowed to act on amazon.com",
		});
		expect(denied.executeScript).not.toHaveBeenCalled();

		vi.unstubAllGlobals();
		const closed = stubBrowser([]);
		const again = read();
		await untilWindowOpens(closed.create);
		closed.closeWindow();
		await expect(again).resolves.toMatchObject({
			error: "assist was not allowed to act on amazon.com",
		});
	});

	it.each([
		["before screenshots", ["https://*.amazon.com/*", "<all_urls>"]],
		["after screenshots", ["<all_urls>"]],
	])("remembers a site allowed %s", async (_when, origins) => {
		const { create } = stubBrowser(origins, { "amazon.com": 1 });
		await expect(read()).resolves.toMatchObject({ ok: true });
		await expect(runBrowserRequest({ op: "status" })).resolves.toMatchObject({
			result: { siteAccess: "granted", contentScript: true },
		});
		expect(create).not.toHaveBeenCalled();
	});

	it("keeps a site an older version left only in Firefox, and once removed asks again", async () => {
		const { create, answer, stored } = stubBrowser([
			"https://*.amazon.com/*",
			"<all_urls>",
		]);
		await expect(read()).resolves.toMatchObject({ ok: true });
		expect(stored).toMatchObject({
			siteGrants: { "amazon.com": 0 },
			siteGrantsImported: true,
		});
		expect(create).not.toHaveBeenCalled();

		stored.siteGrants = {};
		const reply = read();
		await untilWindowOpens(create);
		answer(false);
		await expect(reply).resolves.toMatchObject({ ok: false });
	});

	it("covers subdomains of a site allowed after screenshots", async () => {
		const { create } = stubBrowser(
			["<all_urls>"],
			{ "amazon.com": 1 },
			"https://smile.amazon.com/",
		);
		await expect(read()).resolves.toMatchObject({ ok: true });
		expect(create).not.toHaveBeenCalled();
	});

	it.each([
		["never allowed while screenshots are", ["<all_urls>"], { "ebay.com": 1 }],
		["recorded but no longer held by Firefox", [], { "amazon.com": 1 }],
	])("asks for a site %s", async (_which, origins, grants) => {
		const { create, answer } = stubBrowser(origins, grants);
		await expect(runBrowserRequest({ op: "status" })).resolves.toMatchObject({
			result: { siteAccess: "not granted" },
		});
		expect(create).not.toHaveBeenCalled();
		const reply = read();
		await untilWindowOpens(create);
		answer(false);
		await expect(reply).resolves.toMatchObject({ ok: false });
	});

	it("asks again once the site is revoked in Firefox, even with screenshots allowed", async () => {
		const { create, answer, revoke, stored } = stubBrowser(["<all_urls>"], {
			"amazon.com": 1,
			"ebay.com": 2,
		});
		revoke("https://*.amazon.com/*");
		await vi.waitFor(() =>
			expect(stored.siteGrants).toEqual({ "ebay.com": 2 }),
		);
		const reply = read();
		await untilWindowOpens(create);
		answer(false);
		await expect(reply).resolves.toMatchObject({ ok: false });
	});

	it.each([
		["fails to open", () => Promise.reject(new Error("blocked"))],
		["never opens", () => new Promise(() => undefined)],
	])(
		"fails when the prompt %s, and asks afresh next time",
		async (_how, open) => {
			vi.useFakeTimers();
			try {
				const { create, answer } = stubBrowser([]);
				create.mockImplementationOnce(open);
				const reply = read();
				await vi.advanceTimersByTimeAsync(5_000);
				await expect(reply).resolves.toMatchObject({
					ok: false,
					error: expect.stringContaining("Firefox did not open the window"),
				});
				create.mockClear();
				const retry = read();
				await vi.advanceTimersByTimeAsync(0);
				expect(create).toHaveBeenCalledTimes(1);
				answer(true);
				await expect(retry).resolves.toMatchObject({ ok: true });
			} finally {
				vi.useRealTimers();
			}
		},
	);

	it("closes a prompt that opens after the request gave up", async () => {
		vi.useFakeTimers();
		try {
			const { create, remove } = stubBrowser([]);
			let open = (_window: { id: number }) => {};
			create.mockReturnValueOnce(new Promise((resolve) => (open = resolve)));
			const reply = read();
			await vi.advanceTimersByTimeAsync(5_000);
			await reply;
			open({ id: 42 });
			await vi.advanceTimersByTimeAsync(0);
			expect(remove).toHaveBeenCalledWith(42);
		} finally {
			vi.useRealTimers();
		}
	});

	it("opens the prompt while a raise hangs, telling each request it waits", async () => {
		const { create, answer } = stubBrowser([]);
		const raiseWindow = vi.fn(() => new Promise<void>(() => undefined));
		const waits = [vi.fn(), vi.fn()];
		const [first, second] = waits.map((onGrant) =>
			runBrowserRequest({ op: "read" }, { onGrant, raiseWindow }),
		);
		await untilWindowOpens(create);
		await vi.waitFor(() => expect(raiseWindow).toHaveBeenCalled());
		expect(create).toHaveBeenCalledTimes(1);
		for (const onGrant of waits)
			expect(onGrant).toHaveBeenCalledWith({
				state: "waiting",
				wants: "act on amazon.com",
				ask: { domain: "amazon.com", tab: undefined, remote: false },
			});
		answer(false);
		await Promise.all([first, second]);
	});
});
