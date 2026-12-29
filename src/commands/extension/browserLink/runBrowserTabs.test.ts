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
	{ allSites = true, screenshotsAllowed = true } = {},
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
				get: async () =>
					screenshotsAllowed ? { screenshotsAllowedAt: 1 } : {},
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

	it.each([
		[
			"Firefox has every site but the user never allowed screenshots",
			{ screenshotsAllowed: false },
		],
		["Firefox took <all_urls> away", { allSites: false }],
	])(
		"opens the screenshots grant window before capturing when %s",
		async (_when, state) => {
			const captureTab = vi.fn();
			const create = vi.fn().mockResolvedValue({ id: undefined });
			stub({ captureTab }, { create }, state);
			await expect(
				runBrowserRequest({ op: "screenshot" }),
			).resolves.toMatchObject({
				ok: false,
				error: expect.stringContaining("did not open the window"),
			});
			expect(create.mock.calls[0][0].url).toMatch(
				/^moz-extension:\/\/x\/grant\.html\?domain=github\.com&id=.+&for=screenshots&tab=a%2Fb$/,
			);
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

describe("runBrowserRequest status", () => {
	afterEach(() => vi.unstubAllGlobals());

	it.each([
		[true, {}],
		[false, { screenshotsAllowed: false }],
		[false, { allSites: false }],
	])("says screenshots are allowed: %s, given %o", async (allowed, state) => {
		const create = vi.fn();
		stub({ sendMessage: async () => ({ running: true }) }, { create }, state);
		await expect(runBrowserRequest({ op: "status" })).resolves.toMatchObject({
			ok: true,
			result: { screenshots: allowed },
		});
		expect(create).not.toHaveBeenCalled();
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
