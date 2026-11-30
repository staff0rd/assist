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

function stubBrowser(origins: string[]) {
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
			query: async () => [amazon],
			sendMessage: vi
				.fn()
				.mockResolvedValue({ running: true, result: { tree: "t" } }),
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
});
