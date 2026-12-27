import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { listenForSiteGrants } from "../siteGrant/listenForSiteGrants";
import { runBrowserRequest } from "./runBrowserRequest";
import { BROWSER_BADGE_TYPE, type BrowserRequest } from "./types";

const GITHUB = "https://github.com/behind";
const SHOP = "https://shop.example.com/behind";
const doing = "Testing";
const never = () => new Promise<never>(() => undefined);

type Options = {
	url?: string;
	active?: boolean;
	origins?: string[];
	scriptLoaded?: boolean;
	answerBadge?: () => Promise<unknown>;
	inject?: () => Promise<unknown>;
	allow?: boolean;
};

function setup({
	url = GITHUB,
	active = false,
	origins = [],
	scriptLoaded = true,
	answerBadge = async () => true,
	inject = async () => [],
	allow = true,
}: Options = {}) {
	const calls: string[] = [];
	let loaded = scriptLoaded;
	const listeners: ((message: unknown) => unknown)[] = [];
	const browser = {
		runtime: {
			getManifest: () => ({ version: "1.0.0" }),
			getURL: (path: string) => `https://x/${path}`,
			onMessage: {
				addListener: (l: (message: unknown) => unknown) => listeners.push(l),
			},
		},
		tabs: {
			query: async () => [{ id: 7, windowId: 1, active, url }],
			sendMessage: async (
				_tabId: number,
				message: { type: string; doing?: string },
			) => {
				if (!loaded) throw new Error("no receiver");
				if (message.type === BROWSER_BADGE_TYPE) {
					calls.push(`overlay:${message.doing}`);
					return answerBadge();
				}
				calls.push("probe");
				return {
					running: true,
					result: { lines: [], truncated: false, frames: [] },
				};
			},
			update: async (_tabId: number, props: object) => {
				if ("active" in props) calls.push("switch");
			},
			get: async () => ({ status: "complete", url }),
			captureTab: async () => "data:image/png;base64,AAAA",
		},
		windows: {
			getLastFocused: async () => ({ id: 1 }),
			create: async (window: { url: string }) => {
				calls.push("prompt");
				const id = new URL(window.url).searchParams.get("id");
				setTimeout(() => {
					for (const listener of listeners)
						listener({ type: "assist-site-grant", id, allowed: allow });
				}, 1_000);
				return { id: 99 };
			},
			remove: async () => undefined,
			onRemoved: { addListener: () => undefined },
		},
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
		scripting: {
			executeScript: async () => {
				await inject();
				loaded = true;
				return [];
			},
		},
		userScripts: { execute: async () => [{ result: {} }] },
	};
	vi.stubGlobal("browser", browser);
	listenForSiteGrants(browser as never);
	const raiseWindow = async ({ windowId }: { windowId?: number }) => {
		calls.push(windowId === 99 ? "raise prompt" : "raise");
	};
	const start = (request: BrowserRequest) =>
		runBrowserRequest({ ...request, url, doing } as BrowserRequest, {
			raiseWindow,
		});
	return { calls, start };
}

async function run(options: Options, request: BrowserRequest = { op: "read" }) {
	const { calls, start } = setup(options);
	const reply = start(request);
	await vi.runAllTimersAsync();
	return { calls, reply: await reply };
}

const OVERLAY = `overlay:${doing}`;
const granted = { url: SHOP, origins: ["https://*.example.com/*"] };

const pageCommands: BrowserRequest[] = [
	{ op: "read" },
	{ op: "find", query: "x" },
	{ op: "inspect", selector: "a" },
	{ op: "snapshot" },
	{ op: "screenshot" },
	{ op: "console" },
	{ op: "click", ref: "ref_1" },
	{ op: "type", ref: "ref_1", text: "x" },
	{ op: "upload", name: "a.txt", mime: "text/plain", base64: "" },
	{ op: "navigate", to: "https://github.com/next" },
	{ op: "run", code: "1" },
];

describe("runBrowserRequest overlay order", () => {
	beforeEach(() => vi.useFakeTimers());
	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it.each(pageCommands)(
		"shows the overlay before $op switches and raises",
		async (request) => {
			const { calls } = await run({}, request);
			expect(calls.slice(0, 3)).toEqual([OVERLAY, "switch", "raise"]);
		},
	);

	it.each(pageCommands)(
		"shows the overlay before $op raises an active tab",
		async (request) => {
			const { calls } = await run({ active: true }, request);
			expect(calls.slice(0, 2)).toEqual([OVERLAY, "raise"]);
			expect(calls).not.toContain("switch");
		},
	);

	it("loads the script first on an allowed site that lacks it", async () => {
		const { calls } = await run({ ...granted, scriptLoaded: false });
		expect(calls).toEqual([OVERLAY, "switch", "raise", "probe"]);
	});

	it("prompts first, then shows the overlay before raising", async () => {
		const { calls } = await run({ url: SHOP, scriptLoaded: false });
		expect(calls).toEqual([
			"switch",
			"prompt",
			"raise prompt",
			OVERLAY,
			"raise",
			"probe",
		]);
	});

	it("shows no overlay when access is refused", async () => {
		const { calls, reply } = await run({ url: SHOP, allow: false });
		expect(reply.ok).toBe(false);
		expect(calls).toEqual(["switch", "prompt", "raise prompt"]);
	});

	it.each<[string, Options]>([
		[
			"rejects the overlay",
			{ answerBadge: () => Promise.reject(new Error("no")) },
		],
		["never answers the overlay", { answerBadge: never }],
	])("still switches, raises and acts when the page %s", async (_how, page) => {
		const { calls, reply } = await run(page);
		expect(reply.ok).toBe(true);
		expect(calls).toEqual([OVERLAY, "switch", "raise", "probe"]);
	});

	it("switches and raises within 300ms while the script cannot load", async () => {
		const { calls, start } = setup({
			...granted,
			scriptLoaded: false,
			inject: never,
		});
		void start({ op: "read" });
		await vi.advanceTimersByTimeAsync(300);
		expect(calls).toEqual(["switch", "raise"]);
	});

	it("does not draw a late overlay once the script finally loads", async () => {
		const { calls } = await run({
			...granted,
			scriptLoaded: false,
			inject: () => new Promise((resolve) => setTimeout(resolve, 2_000)),
		});
		expect(calls).toEqual(["switch", "raise", "probe"]);
	});

	it("switches and raises for a page assist cannot act on", async () => {
		const { calls, reply } = await run({ url: "about:addons" });
		expect(reply.ok).toBe(false);
		expect(calls).toEqual(["switch", "raise"]);
	});
});
