import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { answerRelayRequest } from "./answerRelayRequest";
import { BROWSER_PROBE_TYPE, RUN_APPROVAL_TIMEOUT_MS } from "./types";

const MARKER = "assist-show ";

function setup({
	url = "https://github.com/a",
	os = "win",
	raises = true,
} = {}) {
	const calls: string[] = [];
	const responses: Record<string, unknown>[] = [];
	const tab = { id: 7, windowId: 2, active: false, url };
	const tabs = [{ ...tab, id: 1, windowId: 1, active: true, url: "" }, tab];
	const receive = (message: object) =>
		answerRelayRequest(socket, JSON.stringify(message), vi.fn());
	const socket = {
		readyState: WebSocket.OPEN,
		send: (data: string) => {
			const message = JSON.parse(data);
			if (message.type === "response") responses.push(message);
			if (message.type !== "raise") return;
			calls.push(`raise:${message.windowId}`);
			void receive({ type: "raised", id: message.id, ok: raises });
		},
	} as unknown as WebSocket;
	vi.stubGlobal("browser", {
		runtime: {
			getManifest: () => ({ version: "1.0.0" }),
			getURL: (path: string) => `https://extension/${path}`,
			getPlatformInfo: async () => ({ os }),
		},
		tabs: {
			query: async () => tabs,
			sendMessage: (_id: number, { type }: { type: string }) =>
				type === BROWSER_PROBE_TYPE
					? new Promise((resolve) =>
							setTimeout(
								() =>
									resolve({
										running: true,
										result: { decision: "timeout", host: "github.com" },
									}),
								RUN_APPROVAL_TIMEOUT_MS,
							),
						)
					: Promise.resolve(true),
			update: async (id: number) => {
				calls.push(`switch:${id}`);
				for (const t of tabs) t.active = t.id === id;
			},
		},
		windows: {
			getLastFocused: async () => ({ id: 1 }),
			create: async () => ({ id: 99 }),
			remove: async () => undefined,
			update: async (id: number, props: object) => {
				calls.push(`window:${id}:${JSON.stringify(props)}`);
			},
		},
		permissions: {
			contains: async () => true,
			getAll: async () => ({ origins: [] }),
		},
		storage: { local: { get: async () => ({}), set: async () => undefined } },
		scripting: { executeScript: async () => [] },
		userScripts: { execute: async () => [] },
	});
	const run = async (id: string) => {
		void receive({
			type: "request",
			id,
			op: "run",
			url: new URL(url).host,
			code: "return 1",
		});
		await vi.advanceTimersByTimeAsync(10_000);
		calls.length = 0;
	};
	const show = async (prompt: string, raise?: object) => {
		void receive({ type: "show-prompt", id: "show", prompt, raise });
		await vi.advanceTimersByTimeAsync(100);
		return responses.find(({ id }) => id === "show");
	};
	return { calls, tabs, run, show };
}

const shown = { ok: true, type: "response" };
const marked = (windowId: number) => [
	`window:${windowId}:{"titlePreface":"${MARKER}"}`,
	`raise:${windowId}`,
	`window:${windowId}:{"titlePreface":""}`,
];

describe("showPrompt", () => {
	beforeEach(() => vi.useFakeTimers());
	afterEach(async () => {
		await vi.runAllTimersAsync();
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it("switches back to a script approval's tab and raises its window", async () => {
		const { calls, tabs, run, show } = setup();
		await run("r1");
		for (const tab of tabs) tab.active = tab.id === 1;
		expect(await show("r1", { marker: MARKER })).toMatchObject(shown);
		expect(calls).toEqual(["switch:7", ...marked(2)]);
	});

	it("raises the page's window, then the grant window, also for a second request sharing it", async () => {
		const { calls, tabs, run, show } = setup({ url: "https://amazon.com/" });
		await run("r1");
		await run("r2");
		for (const tab of tabs) tab.active = tab.id === 1;
		expect(await show("r2", { marker: MARKER })).toMatchObject(shown);
		expect(calls).toEqual(["switch:7", ...marked(2), ...marked(99)]);
	});

	it("still raises the grant window when the page's tab is gone", async () => {
		const { calls, tabs, run, show } = setup({ url: "https://amazon.com/" });
		await run("r1");
		tabs.length = 1;
		expect(await show("r1", { marker: MARKER })).toMatchObject(shown);
		expect(calls).toEqual(marked(99));
	});

	it.each([
		["the browser is not on Windows", "mac", { marker: MARKER }],
		["the server offers no raise", "win", undefined],
	])("asks Firefox to focus the window when %s", async (_name, os, raise) => {
		const { calls, run, show } = setup({ url: "https://amazon.com/", os });
		await run("r1");
		expect(await show("r1", raise)).toMatchObject(shown);
		expect(calls).toEqual([
			'window:2:{"focused":true}',
			'window:99:{"focused":true}',
		]);
	});

	it("reports a window the server could not raise", async () => {
		const { run, show } = setup({ raises: false });
		await run("r1");
		expect(await show("r1", { marker: MARKER })).toMatchObject({
			ok: false,
			error: "the prompt's window could not be raised",
		});
	});

	it("reports a prompt that already closed", async () => {
		const { run, show } = setup();
		await run("r1");
		await vi.advanceTimersByTimeAsync(RUN_APPROVAL_TIMEOUT_MS);
		expect(await show("r1", { marker: MARKER })).toMatchObject({
			ok: false,
			error: "no such prompt is open",
		});
	});

	it("reports a script approval whose tab is gone", async () => {
		const { tabs, run, show } = setup();
		await run("r1");
		tabs.length = 1;
		expect(await show("r1")).toMatchObject({
			ok: false,
			error: "the tab showing the prompt is gone",
		});
	});
});
