import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runBrowserRequest } from "./runBrowserRequest";
import { BROWSER_BADGE_TYPE, type BrowserRequest } from "./types";

const GITHUB = "https://github.com/a";
const SHOP = "https://shop.example.com/a";
const SHOP_ORIGIN = "https://*.example.com/*";
const doing = "Testing";
const OVERLAY = `overlay:${doing}`;
const never = () => new Promise<never>(() => undefined);

type Options = {
	url?: string;
	active?: boolean;
	origins?: string[];
	commitsAt?: number;
	acceptsAt?: number;
	completesAt?: number;
	answerBadge?: () => Promise<unknown>;
	raise?: () => Promise<void>;
};

function setup({
	url = GITHUB,
	active = false,
	origins = [],
	commitsAt = 0,
	acceptsAt = 0,
	completesAt = 5_000,
	answerBadge = async () => true,
	raise = async () => undefined,
}: Options = {}) {
	const calls: string[] = [];
	const startedAt = Date.now();
	const elapsed = () => Date.now() - startedAt;
	const allowed = url === GITHUB;
	let injected = false;
	const create = vi.fn();
	const sendMessage = vi.fn(
		async (_id: number, message: { type: string; doing?: string }) => {
			if (elapsed() < acceptsAt || !(allowed || injected))
				throw new Error("no receiver");
			if (message.type !== BROWSER_BADGE_TYPE) {
				calls.push("probe");
				return { running: true, result: { lines: [], frames: [] } };
			}
			calls.push(`overlay:${message.doing}`);
			return answerBadge();
		},
	);
	const executeScript = vi.fn(async (injection: object) => {
		if (elapsed() < commitsAt) throw new Error("Missing host permission");
		injected = true;
		return [injection];
	});
	vi.stubGlobal("browser", {
		runtime: {
			getManifest: () => ({ version: "1.0.0" }),
			getURL: (path: string) => `moz-extension://x/${path}`,
		},
		tabs: {
			query: async () => [{ id: 7, windowId: 1, active, url }],
			create: async () => {
				calls.push("open");
				return { id: 7, windowId: 1, active: true, url: "about:blank" };
			},
			get: async () =>
				elapsed() < commitsAt
					? { url: "about:blank", status: "complete" }
					: { url, status: elapsed() < completesAt ? "loading" : "complete" },
			update: async () => calls.push("switch"),
			remove: async () => calls.push("close"),
			sendMessage,
		},
		windows: { getLastFocused: async () => ({ id: 1 }), create },
		permissions: {
			contains: async () => true,
			getAll: async () => ({ origins }),
		},
		storage: {
			local: {
				get: async () => ({
					siteGrants: { "example.com": 1 },
					siteGrantsImported: true,
				}),
			},
		},
		scripting: { executeScript },
	});
	const start = (request: BrowserRequest) =>
		runBrowserRequest(request, {
			raiseWindow: async () => {
				calls.push("raise");
				await raise();
			},
		});
	return { calls, create, elapsed, executeScript, sendMessage, start };
}

const focus: BrowserRequest = { op: "tabs", action: "focus", tabId: 7, doing };
const open: BrowserRequest = { op: "tabs", action: "open", to: GITHUB, doing };

describe("runBrowserRequest tabs overlay", () => {
	beforeEach(() => vi.useFakeTimers());
	afterEach(async () => {
		await vi.runAllTimersAsync();
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	describe("--focus", () => {
		it.each<[string, Options]>([
			["an assist host", {}],
			["an allowed site", { url: SHOP, origins: [SHOP_ORIGIN] }],
		])("shows the overlay before switching to %s", async (_site, options) => {
			const { calls, start } = setup(options);
			await expect(start(focus)).resolves.toMatchObject({ ok: true });
			expect(calls).toEqual([OVERLAY, "switch", "raise"]);
		});

		it.each([SHOP, "about:addons"])(
			"switches to %s without an overlay or a prompt",
			async (url) => {
				const { calls, create, sendMessage, start } = setup({ url });
				await expect(start(focus)).resolves.toMatchObject({ ok: true });
				expect(calls).toEqual(["switch", "raise"]);
				expect(create).not.toHaveBeenCalled();
				expect(sendMessage).not.toHaveBeenCalled();
			},
		);

		it("still switches and raises within 300ms when the page never answers", async () => {
			const { calls, start } = setup({ answerBadge: never });
			void start(focus);
			await vi.advanceTimersByTimeAsync(300);
			expect(calls).toEqual([OVERLAY, "switch", "raise"]);
		});
	});

	describe("--open", () => {
		it.each<[string, Options]>([
			["an assist host", { acceptsAt: 400 }],
			["an allowed site", { url: SHOP, origins: [SHOP_ORIGIN] }],
		])(
			"shows the overlay on %s while it loads and the raise is pending",
			async (_site, options) => {
				const { calls, start } = setup({
					commitsAt: 400,
					raise: never,
					...options,
				});
				void start(open);
				await vi.advanceTimersByTimeAsync(390);
				expect(calls).toEqual(["open", "raise"]);
				await vi.advanceTimersByTimeAsync(60);
				expect(calls).toEqual(["open", "raise", OVERLAY]);
				await vi.runAllTimersAsync();
				expect(calls).toHaveLength(3);
			},
		);

		it("loads the script without waiting for the page to finish", async () => {
			const { executeScript, start } = setup({
				url: SHOP,
				origins: [SHOP_ORIGIN],
			});
			await start(open);
			await vi.advanceTimersByTimeAsync(0);
			expect(executeScript).toHaveBeenCalledWith(
				expect.objectContaining({ injectImmediately: true }),
			);
		});

		it("raises and replies without waiting for the overlay", async () => {
			const { calls, elapsed, start } = setup({ acceptsAt: 3_000 });
			await expect(start(open)).resolves.toMatchObject({ ok: true });
			expect(elapsed()).toBe(0);
			expect(calls).toEqual(["open", "raise"]);
		});

		it("shows no overlay or prompt on a site that is not allowed", async () => {
			const { calls, create, executeScript, sendMessage, start } = setup({
				url: SHOP,
			});
			await expect(start(open)).resolves.toMatchObject({ ok: true });
			await vi.runAllTimersAsync();
			expect(calls).toEqual(["open", "raise"]);
			for (const call of [create, executeScript, sendMessage])
				expect(call).not.toHaveBeenCalled();
		});

		it("stops trying when the page never accepts the overlay", async () => {
			const { elapsed, start } = setup({
				acceptsAt: Infinity,
				completesAt: Infinity,
			});
			await start(open);
			await vi.runAllTimersAsync();
			expect(elapsed()).toBeLessThanOrEqual(10_050);
		});

		it("leaves the overlay to the next command on the same tab", async () => {
			const { calls, start } = setup({ active: true, acceptsAt: 100 });
			await start(open);
			const read = start({ op: "read", doing: "Reading" });
			await vi.runAllTimersAsync();
			await read;
			expect(calls).not.toContain(OVERLAY);
		});
	});

	it("closes a tab without an overlay", async () => {
		const { calls, start } = setup();
		await start({ op: "tabs", action: "close", tabId: 7 });
		expect(calls).toEqual(["close"]);
	});
});
