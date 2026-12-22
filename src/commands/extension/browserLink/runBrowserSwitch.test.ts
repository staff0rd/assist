import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runBrowserRequest } from "./runBrowserRequest";
import { BROWSER_BADGE_TYPE, type BrowserRequest } from "./types";

const front = {
	id: 1,
	windowId: 1,
	active: true,
	url: "https://github.com/front",
};

const behind = {
	id: 7,
	windowId: 1,
	active: false,
	url: "https://github.com/behind",
};

function stub(target = behind, switchTab = async () => ({})) {
	const calls: string[] = [];
	const record =
		(name: string, result: unknown = {}) =>
		async () => {
			calls.push(name);
			return result;
		};
	vi.stubGlobal("browser", {
		runtime: {
			getManifest: () => ({ version: "1.0.0" }),
			getURL: (path: string) => `moz-extension://x/${path}`,
		},
		tabs: {
			query: async () => [front, target],
			sendMessage: async (_tabId: number, message: { type: string }) => {
				calls.push(message.type === BROWSER_BADGE_TYPE ? "badge" : "probe");
				return {
					running: true,
					result: { lines: [], truncated: false, frames: [] },
				};
			},
			update: async (tabId: number, props: object) => {
				calls.push(`update:${tabId}:${Object.keys(props).join(",")}`);
				return "active" in props ? switchTab() : {};
			},
			get: async () => ({ status: "complete", url: target.url }),
			captureTab: record("capture", "data:image/png;base64,AAAA"),
		},
		windows: {
			getLastFocused: async () => ({ id: 1 }),
			create: async () => {
				calls.push("grant window");
				throw new Error("blocked");
			},
		},
		permissions: {
			contains: async () => true,
			getAll: async () => ({ origins: [] }),
		},
		userScripts: { execute: record("script", [{ result: {} }]) },
	});
	return calls;
}

async function run(request: BrowserRequest) {
	const reply = runBrowserRequest(request);
	await vi.runAllTimersAsync();
	return reply;
}

const SWITCH = "update:7:active";

const pageCommands: BrowserRequest[] = [
	{ op: "read", url: "behind" },
	{ op: "find", url: "behind", query: "x" },
	{ op: "inspect", url: "behind", selector: "a" },
	{ op: "snapshot", url: "behind" },
	{ op: "screenshot", url: "behind" },
	{ op: "console", url: "behind" },
	{ op: "click", url: "behind", ref: "ref_1" },
	{ op: "type", url: "behind", ref: "ref_1", text: "x" },
	{ op: "navigate", url: "behind", to: "https://github.com/next" },
	{ op: "run", url: "behind", code: "1" },
];

describe("runBrowserRequest tab switching", () => {
	beforeEach(() => vi.useFakeTimers());
	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it.each(pageCommands)(
		"shows the overlay, then switches to a background tab, before $op acts",
		async (request) => {
			const calls = stub();
			await run(request);
			expect(calls.slice(0, 2)).toEqual(["badge", SWITCH]);
			expect(calls.length).toBeGreaterThan(2);
			expect(calls.filter((call) => call === SWITCH)).toHaveLength(1);
		},
	);

	it.each(pageCommands)(
		"does not switch when $op targets a tab already active",
		async (request) => {
			const calls = stub({ ...behind, active: true });
			await run(request);
			expect(calls).not.toContain(SWITCH);
			expect(calls.length).toBeGreaterThan(0);
		},
	);

	it("switches before asking for site access", async () => {
		const calls = stub({ ...behind, url: "https://shop.example.com/behind" });
		await run({ op: "read", url: "behind" });
		expect(calls).toEqual([SWITCH, "grant window"]);
	});

	it("still runs the command when Firefox will not switch tabs", async () => {
		const calls = stub(behind, async () => {
			throw new Error("no");
		});
		await expect(run({ op: "read", url: "behind" })).resolves.toMatchObject({
			ok: true,
		});
		expect(calls).toEqual(["badge", SWITCH, "probe"]);
	});

	it.each<BrowserRequest>([
		{ op: "status", url: "behind" },
		{ op: "tabs", action: "list" },
		{ op: "console", all: true },
	])("never switches tabs for $op", async (request) => {
		const calls = stub();
		await expect(run(request)).resolves.toMatchObject({ ok: true });
		expect(calls).not.toContain(SWITCH);
	});
});
