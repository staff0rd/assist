import { afterEach, describe, expect, it, vi } from "vitest";
import { runBrowserRequest } from "./runBrowserRequest";

const github = {
	id: 7,
	windowId: 1,
	active: true,
	url: "https://github.com/a/b",
	title: "a/b",
};
const shop = {
	id: 9,
	windowId: 2,
	active: false,
	url: "https://shop.example/",
};

function stub(
	tabs: Record<string, unknown>,
	windows: Record<string, unknown> = {},
	{ allSites = true } = {},
) {
	vi.stubGlobal("browser", {
		runtime: {
			getManifest: () => ({ version: "1.0.0" }),
			getURL: (path: string) => `moz-extension://x/${path}`,
		},
		tabs: { query: async () => [github, shop], ...tabs },
		windows: { getLastFocused: async () => ({ id: 1 }), ...windows },
		permissions: {
			contains: async ({ origins }: { origins?: string[] }) =>
				allSites && origins?.[0] === "<all_urls>",
			getAll: async () => ({ origins: allSites ? ["<all_urls>"] : [] }),
		},
		storage: {
			local: {
				get: async () => ({}),
				set: async () => undefined,
			},
		},
	});
}

describe("runBrowserRequest screenshot", () => {
	afterEach(() => vi.unstubAllGlobals());

	it("returns the target tab's PNG as base64", async () => {
		const captureTab = vi
			.fn()
			.mockResolvedValue("data:image/png;base64,iVBORw0KGgo=");
		stub({ captureTab });
		await expect(runBrowserRequest({ op: "screenshot" })).resolves.toEqual({
			ok: true,
			result: { tabUrl: github.url, png: "iVBORw0KGgo=" },
		});
		expect(captureTab).toHaveBeenCalledWith(7, { format: "png" });
	});

	it("says Firefox wants <all_urls> when it refuses on permissions", async () => {
		stub({
			captureTab: vi
				.fn()
				.mockRejectedValue(new Error("Missing host permission for the tab")),
		});
		await expect(
			runBrowserRequest({ op: "screenshot" }),
		).resolves.toMatchObject({
			ok: false,
			error: expect.stringContaining("<all_urls>"),
		});
	});

	it.each([github.url, shop.url])(
		"fails on %s without asking when Firefox took <all_urls> away",
		async (url) => {
			const captureTab = vi.fn();
			const create = vi.fn();
			stub({ captureTab }, { create }, { allSites: false });
			await expect(
				runBrowserRequest({ op: "screenshot", url }),
			).resolves.toMatchObject({
				ok: false,
				error: expect.stringContaining("Permissions tab in about:addons"),
			});
			expect(create).not.toHaveBeenCalled();
			expect(captureTab).not.toHaveBeenCalled();
		},
	);

	it("says the same when captureTab is withheld entirely", async () => {
		stub({});
		await expect(
			runBrowserRequest({ op: "screenshot" }),
		).resolves.toMatchObject({
			ok: false,
			error: expect.stringContaining("unavailable"),
		});
	});
});

describe("runBrowserRequest tabs", () => {
	afterEach(() => vi.unstubAllGlobals());

	it("lists every tab, including ones on sites without a grant", async () => {
		stub({});
		await expect(
			runBrowserRequest({ op: "tabs", action: "list" }),
		).resolves.toEqual({
			ok: true,
			result: {
				tabUrl: "",
				containers: false,
				tabs: [
					{ id: 7, active: true, windowId: 1, title: "a/b", url: github.url },
					{
						id: 9,
						active: false,
						windowId: 2,
						title: undefined,
						url: shop.url,
					},
				],
			},
		});
	});

	it("opens a URL in a new tab", async () => {
		const create = vi.fn().mockResolvedValue({
			id: 11,
			active: true,
			windowId: 1,
			url: "https://example.com/",
		});
		stub({ create });
		await expect(
			runBrowserRequest({
				op: "tabs",
				action: "open",
				to: "https://example.com/",
			}),
		).resolves.toMatchObject({
			ok: true,
			result: { tabUrl: "https://example.com/", tabs: [{ id: 11 }] },
		});
		expect(create).toHaveBeenCalledWith({ url: "https://example.com/" });
	});

	it("focuses a tab without focusing its window", async () => {
		const update = vi.fn().mockResolvedValue({});
		const windowUpdate = vi.fn().mockResolvedValue({});
		stub({ update }, { update: windowUpdate });
		await expect(
			runBrowserRequest({ op: "tabs", action: "focus", tabId: 9 }),
		).resolves.toMatchObject({
			ok: true,
			result: { tabUrl: shop.url, tabs: [{ id: 9, active: true }] },
		});
		expect(update).toHaveBeenCalledWith(9, { active: true });
		expect(windowUpdate).not.toHaveBeenCalled();
	});

	it("closes a tab", async () => {
		const remove = vi.fn().mockResolvedValue(undefined);
		stub({ remove });
		await expect(
			runBrowserRequest({ op: "tabs", action: "close", tabId: 9 }),
		).resolves.toEqual({ ok: true, result: { tabUrl: shop.url, tabs: [] } });
		expect(remove).toHaveBeenCalledWith(9);
	});

	it("fails on an unknown tab id", async () => {
		const remove = vi.fn();
		stub({ remove });
		await expect(
			runBrowserRequest({ op: "tabs", action: "close", tabId: 99 }),
		).resolves.toMatchObject({
			ok: false,
			error: expect.stringContaining("no open tab has id 99"),
		});
		expect(remove).not.toHaveBeenCalled();
	});
});
