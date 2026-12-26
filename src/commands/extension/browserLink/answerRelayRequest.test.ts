import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { answerRelayRequest } from "./answerRelayRequest";
import { BROWSER_BADGE_TYPE, type BrowserRequest } from "./types";

const front = {
	id: 1,
	windowId: 1,
	active: true,
	url: "https://github.com/front",
};
const behind = {
	id: 7,
	windowId: 2,
	active: false,
	url: "https://github.com/behind",
};
const MARKER = "assist-12345678 ";

function setup({
	os = "win",
	answers = true,
	raised: canRaise = true,
	updateFails = false,
	updateHangs = false,
	promptOpens = false,
} = {}) {
	const calls: string[] = [];
	const ws = {
		readyState: WebSocket.OPEN,
		send: (data: string) => {
			const { type, windowId, ok, state } = JSON.parse(data);
			calls.push(
				type === "opening" ? type : `${type}:${windowId ?? state ?? ok}`,
			);
			if (["raise", "opening"].includes(type) && answers)
				void answerRelayRequest(
					socket,
					JSON.stringify({ type: "raised", id: "r1", ok: canRaise }),
					vi.fn(),
				);
		},
	};
	const socket = ws as unknown as WebSocket;
	vi.stubGlobal("browser", {
		runtime: {
			getManifest: () => ({ version: "1.0.0" }),
			getURL: (path: string) => `moz-extension://x/${path}`,
			getPlatformInfo: async () => ({ os }),
		},
		tabs: {
			query: async () => [front, behind],
			sendMessage: async (_tabId: number, message: { type: string }) => {
				calls.push(message.type === BROWSER_BADGE_TYPE ? "badge" : "probe");
				return {
					running: true,
					result: { lines: [], truncated: false, frames: [] },
				};
			},
			update: async (tabId: number) => calls.push(`switch:${tabId}`),
			create: async () => ({ ...front, id: 11 }),
			remove: async () => undefined,
		},
		windows: {
			getLastFocused: async () => ({ id: 1 }),
			create: async () => {
				calls.push("grant window");
				if (!promptOpens) throw new Error("blocked");
				return { id: 99 };
			},
			remove: async () => undefined,
			update: async (windowId: number, props: object) => {
				calls.push(`window:${windowId}:${JSON.stringify(props)}`);
				if (updateFails) throw new Error("no");
				if (updateHangs) await new Promise(() => undefined);
			},
		},
		permissions: {
			contains: async () => true,
			getAll: async () => ({ origins: [] }),
		},
	});
	const ask = async (request: BrowserRequest, raise?: object) => {
		const answered = answerRelayRequest(
			socket,
			JSON.stringify({ ...request, type: "request", id: "r1", raise }),
			vi.fn(),
		);
		await vi.runAllTimersAsync();
		await answered;
		return calls;
	};
	return { ask };
}

const raised = (windowId: number) => [
	`window:${windowId}:{"titlePreface":"${MARKER}"}`,
	`raise:${windowId}`,
	`window:${windowId}:{"titlePreface":""}`,
];

describe("answerRelayRequest window raising", () => {
	beforeEach(() => vi.useFakeTimers());
	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it("raises the marked window after switching tabs and before acting", async () => {
		await expect(
			setup().ask(
				{ op: "read", url: "behind" },
				{ marker: MARKER, shownWindowId: 2 },
			),
		).resolves.toEqual([
			"badge",
			"switch:7",
			...raised(2),
			"probe",
			"response:true",
		]);
	});

	it("raises an active tab's window when the previous command used another", async () => {
		await expect(
			setup().ask({ op: "read" }, { marker: MARKER, shownWindowId: 2 }),
		).resolves.toEqual(["badge", ...raised(1), "probe", "response:true"]);
	});

	it("does not raise again for the same tab", async () => {
		await expect(
			setup().ask({ op: "read" }, { marker: MARKER, shownWindowId: 1 }),
		).resolves.toEqual(["badge", "probe", "response:true"]);
	});

	it("asks for site access before raising the prompt, then the tab", async () => {
		const url = behind.url;
		behind.url = "https://shop.example.com/behind";
		const calls = await setup({ promptOpens: true }).ask(
			{ op: "read", url: "behind" },
			{ marker: MARKER },
		);
		behind.url = url;
		expect(calls).toEqual([
			"switch:7",
			"grant:waiting",
			"grant window",
			"grant:opened",
			...raised(99),
			"grant:answered",
			"response:false",
		]);
	});

	it("reports a prompt that cannot open and raises nothing", async () => {
		const url = behind.url;
		behind.url = "https://shop.example.com/behind";
		const calls = await setup().ask(
			{ op: "read", url: "behind" },
			{ marker: MARKER },
		);
		behind.url = url;
		expect(calls).toEqual([
			"switch:7",
			"grant:waiting",
			"grant window",
			"grant:unopened",
			"grant:answered",
			"response:false",
		]);
	});

	it("still acts when Firefox never answers the raise calls", async () => {
		const calls = await setup({ updateHangs: true }).ask(
			{ op: "read", url: "behind" },
			{ marker: MARKER },
		);
		expect(calls.slice(-2)).toEqual(["probe", "response:true"]);
	});

	it.each([
		[
			"open",
			{ op: "tabs", action: "open", to: "https://a.example/" },
			raised(1),
		],
		[
			"focus",
			{ op: "tabs", action: "focus", tabId: 7 },
			["badge", "switch:7", ...raised(2)],
		],
	] as [string, BrowserRequest, string[]][])(
		"raises the window for tabs --%s without focusing it",
		async (_name, request, expected) => {
			await expect(
				setup().ask(request, { marker: MARKER, shownWindowId: 1 }),
			).resolves.toEqual([...expected, "response:true"]);
		},
	);

	it.each<BrowserRequest>([
		{ op: "status", url: "behind" },
		{ op: "tabs", action: "list" },
		{ op: "tabs", action: "close", tabId: 7 },
		{ op: "console", all: true },
	])("never raises for $op $action", async (request) => {
		const calls = await setup().ask(request, { marker: MARKER });
		expect(calls.filter((call) => call !== "probe")).toEqual(["response:true"]);
	});

	it("on macOS focuses the window once the server can hand focus back", async () => {
		await expect(
			setup({ os: "mac" }).ask(
				{ op: "read", url: "behind" },
				{ marker: MARKER },
			),
		).resolves.toEqual([
			"badge",
			"switch:7",
			"raise:2",
			'window:2:{"focused":true}',
			"probe",
			"response:true",
		]);
	});

	it("on macOS warns the server before a permission window opens", async () => {
		const url = behind.url;
		behind.url = "https://shop.example.com/behind";
		const calls = await setup({ os: "mac", promptOpens: true }).ask(
			{ op: "read", url: "behind" },
			{ marker: MARKER },
		);
		behind.url = url;
		expect(calls.indexOf("opening")).toBe(calls.indexOf("grant window") - 1);
		expect(calls).toContain("raise:99");
	});

	it("on macOS leaves keyboard focus alone when the server cannot hand it back", async () => {
		const calls = await setup({ os: "mac", raised: false }).ask(
			{ op: "read", url: "behind" },
			{ marker: MARKER },
		);
		expect(calls).toContain("raise:2");
		expect(calls).not.toContain('window:2:{"focused":true}');
		expect(calls.at(-1)).toBe("response:true");
	});

	it.each([
		["the server offers no raise", {}, undefined],
		["the browser is on Linux", { os: "linux" }, { marker: MARKER }],
	])("only switches tabs when %s", async (_name, options, offer) => {
		await expect(
			setup(options).ask({ op: "read", url: "behind" }, offer),
		).resolves.not.toContain("raise:2");
	});

	it.each([
		["the server never answers", { answers: false }],
		["Firefox will not mark the window", { updateFails: true }],
	])("still runs the command when %s", async (_name, options) => {
		const calls = await setup(options).ask(
			{ op: "read", url: "behind" },
			{ marker: MARKER },
		);
		expect(calls.slice(-2)).toEqual(["probe", "response:true"]);
		expect(calls).toContain('window:2:{"titlePreface":""}');
	});
});
