// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://unsplash.com/s"}
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { listenForSiteGrants } from "../siteGrant/listenForSiteGrants";
import { answerBrowserProbes } from "./answerBrowserProbes";
import { answerRelayRequest } from "./answerRelayRequest";
import { type PromptAnswer, RUN_ALLOWANCES_KEY } from "./types";

type Message = Record<string, unknown> & { type: string; id: string };
type Listener = (message: unknown) => unknown;

const URL_SHOWN = "https://unsplash.com/s";

/** The background and the page's content script, joined by `sendMessage`. */
function setup(stored: Record<string, unknown> = {}) {
	const store: Record<string, unknown> = {
		siteGrants: { "unsplash.com": 1 },
		...stored,
	};
	const listeners: Listener[] = [];
	const page = { gone: false };
	const tabClosed: ((id: number) => void)[] = [];
	const replies: Message[] = [];
	const execute = vi.fn(async () => [{ result: { value: "24" } }]);
	const remove = vi.fn(async () => undefined);
	const attachShadow = vi.spyOn(Element.prototype, "attachShadow");
	const listen = vi.spyOn(HTMLButtonElement.prototype, "addEventListener");
	const browser = {
		runtime: {
			getManifest: () => ({ version: "1.0.0" }),
			getURL: (path: string) => `https://x/${path}`,
			sendMessage: async () => undefined,
			onMessage: { addListener: (l: Listener) => listeners.push(l) },
		},
		tabs: {
			query: async () => [
				{ id: 7, windowId: 1, active: true, url: URL_SHOWN, title: "Photos" },
			],
			sendMessage: async (_tab: number, message: unknown) =>
				page.gone
					? undefined
					: listeners
							.map((l) => l(message))
							.find((reply) => reply !== undefined),
			onRemoved: {
				addListener: (l: (id: number) => void) => tabClosed.push(l),
			},
		},
		windows: {
			getLastFocused: async () => ({ id: 1 }),
			create: vi.fn(async () => ({ id: 99 })),
			remove,
			onRemoved: { addListener: vi.fn() },
		},
		permissions: {
			contains: async () => true,
			getAll: async () => ({ origins: ["<all_urls>"] }),
		},
		storage: {
			local: {
				get: async (key: string) => ({ [key]: store[key] }),
				set: async (items: object) => void Object.assign(store, items),
			},
		},
		scripting: { executeScript: async () => [] },
		userScripts: { execute },
	};
	vi.stubGlobal("browser", browser);
	listenForSiteGrants(browser as never);
	answerBrowserProbes();
	const socket = {
		readyState: WebSocket.OPEN,
		send: (data: string) => replies.push(JSON.parse(data)),
	} as unknown as WebSocket;
	const receive = (message: object) =>
		void answerRelayRequest(socket, JSON.stringify(message), vi.fn());
	const find = (fields: object) =>
		vi.waitFor(() => {
			const reply = replies.find((r) =>
				Object.entries(fields).every(([key, value]) => r[key] === value),
			);
			if (!reply) throw new Error(`no ${JSON.stringify(fields)}`);
			return reply;
		});
	const wants = "run a script on unsplash.com";
	const panelButton = (selector: string) =>
		attachShadow.mock.results
			.map(({ value }) => (value as ShadowRoot).querySelector(selector))
			.filter((button) => button !== null)
			.at(-1) as HTMLButtonElement;
	return {
		page,
		closeTab: () => {
			for (const l of tabClosed) l(7);
		},
		store,
		replies,
		execute,
		remove,
		find,
		panelButton,
		request: (id: string) =>
			receive({ type: "request", id, op: "run", code: "return 24" }),
		scriptPrompt: async (id: string) => {
			const prompt = await find({ id, state: "waiting", wants });
			await vi.waitFor(() => expect(panels()).not.toHaveLength(0));
			return prompt;
		},
		answer: (prompt: string, answer: PromptAnswer) => {
			const id = `${prompt}-${answer}`;
			receive({ type: "answer-prompt", id, prompt, answer });
			return find({ type: "response", id });
		},
		response: (id: string) => find({ type: "response", id }),
		// why: jsdom cannot dispatch a trusted event, so hand the listener one
		userClick: (selector: string) => {
			const button = panelButton(selector);
			const call = listen.mock.contexts.lastIndexOf(button);
			const listener = listen.mock.calls[call]?.[1] as (event: object) => void;
			listener({ isTrusted: true });
		},
	};
}

const panels = () => [
	...document.querySelectorAll("[data-assist-run-approval]"),
];

describe("answering a script request from outside Firefox", () => {
	beforeEach(() => vi.spyOn(console, "log").mockImplementation(() => {}));
	afterEach(() => {
		for (const panel of panels()) panel.remove();
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it("says what is asked and that it can be answered remotely", async () => {
		const { request, scriptPrompt, answer } = setup();
		request("r1");
		expect(await scriptPrompt("r1")).toMatchObject({
			ask: { domain: "unsplash.com", tab: "Photos", remote: true },
		});
		await answer("r1", "deny");
	});

	it.each([
		["the pane", "run", "ran", false],
		["the pane", "allow-hour", "ran", true],
		["the pane", "deny", "declined", false],
		["the panel", "button.run", "ran", false],
		["the panel", "button.allow", "ran", true],
		["the panel", "button.dismiss", "declined", false],
	])("takes from %s: %s", async (from, choice, outcome, allowed) => {
		const view = setup();
		view.request("r1");
		await view.scriptPrompt("r1");
		if (from === "the panel") view.userClick(choice);
		else
			expect(await view.answer("r1", choice as PromptAnswer)).toMatchObject({
				ok: true,
			});
		expect(await view.response("r1")).toMatchObject({
			ok: true,
			result: { outcome },
		});
		expect(panels()).toEqual([]);
		expect(await view.find({ id: "r1", state: "answered" })).toBeTruthy();
		expect(view.execute).toHaveBeenCalledTimes(outcome === "ran" ? 1 : 0);
		expect(view.store[RUN_ALLOWANCES_KEY] !== undefined).toBe(allowed);
	});

	it("takes no answer from the pane once the panel has one", async () => {
		const { request, scriptPrompt, userClick, answer, response, execute } =
			setup();
		request("r1");
		await scriptPrompt("r1");
		userClick("button.dismiss");
		expect(await answer("r1", "run")).toMatchObject({ ok: false });
		expect(await response("r1")).toMatchObject({
			result: { outcome: "declined" },
		});
		expect(execute).not.toHaveBeenCalled();
	});

	it("still ignores the page's own clicks on the panel", async () => {
		const { request, scriptPrompt, panelButton, answer, execute } = setup();
		request("r1");
		await scriptPrompt("r1");
		panelButton("button.run").click();
		expect(panels()).toHaveLength(1);
		await answer("r1", "deny");
		expect(execute).not.toHaveBeenCalled();
	});

	it("tells the agent when the pane was closed without an answer", async () => {
		const { request, scriptPrompt, answer, response, execute } = setup();
		request("r1");
		await scriptPrompt("r1");
		await answer("r1", "close");
		expect(await response("r1")).toMatchObject({
			ok: false,
			error: expect.stringContaining(
				"closed the request to let assist run a script on unsplash.com without answering it",
			),
		});
		expect(panels()).toEqual([]);
		expect(execute).not.toHaveBeenCalled();
	});

	it("refuses a site's plain Allow, which an older pane offers without the script", async () => {
		const { request, scriptPrompt, answer, execute } = setup();
		request("r1");
		await scriptPrompt("r1");
		expect(await answer("r1", "allow")).toMatchObject({
			ok: false,
			error: "that answer is not one for a script",
		});
		expect(panels()).toHaveLength(1);
		expect(execute).not.toHaveBeenCalled();
		await answer("r1", "deny");
	});

	it("says so when the tab closes before an answer", async () => {
		const { request, scriptPrompt, closeTab, response, find, execute } =
			setup();
		request("r1");
		await scriptPrompt("r1");
		await new Promise((resolve) => setTimeout(resolve, 600));
		closeTab();
		expect(await response("r1")).toMatchObject({
			ok: false,
			error: expect.stringContaining("the page closed, reloaded or changed"),
		});
		expect(await find({ id: "r1", state: "answered" })).toBeTruthy();
		expect(execute).not.toHaveBeenCalled();
	});

	it("stops waiting on a page that left without telling Firefox", async () => {
		const { request, scriptPrompt, page, answer, replies, execute } = setup();
		request("r1");
		await scriptPrompt("r1");
		page.gone = true;
		expect(await answer("r1", "run")).toMatchObject({ ok: false });
		await vi.waitFor(
			() =>
				expect(replies).toContainEqual(
					expect.objectContaining({
						id: "r1",
						error: expect.stringContaining("so the script was not run"),
					}),
				),
			{ timeout: 2_000 },
		);
		expect(execute).not.toHaveBeenCalled();
	});

	it("answers only the named one of two panels in a tab", async () => {
		const { request, scriptPrompt, answer, response } = setup();
		request("r1");
		await scriptPrompt("r1");
		request("r2");
		await scriptPrompt("r2");
		await vi.waitFor(() => expect(panels()).toHaveLength(2));
		await answer("r1", "run");
		expect(await response("r1")).toMatchObject({ result: { outcome: "ran" } });
		expect(panels()).toHaveLength(1);
		await answer("r2", "deny");
		expect(await response("r2")).toMatchObject({
			result: { outcome: "declined" },
		});
	});

	it("opens no request while a 1 hour allowance lasts", async () => {
		const { request, response, replies } = setup({
			[RUN_ALLOWANCES_KEY]: { "unsplash.com": Date.now() + 60_000 },
		});
		request("r1");
		expect(await response("r1")).toMatchObject({ result: { outcome: "ran" } });
		expect(replies.some(({ type }) => type === "grant")).toBe(false);
	});

	it("asks for the site and then for the script in one command", async () => {
		const view = setup({ siteGrants: {} });
		view.request("r1");
		await view.find({ state: "waiting", wants: "act on unsplash.com" });
		await vi.waitFor(async () =>
			expect(await view.answer("r1", "allow")).toMatchObject({ ok: true }),
		);
		await view.scriptPrompt("r1");
		expect(view.remove).toHaveBeenCalledWith(99);
		await view.answer("r1", "run");
		expect(await view.response("r1")).toMatchObject({
			result: { outcome: "ran" },
		});
		expect(
			view.replies
				.filter(({ state }) => state === "waiting" || state === "answered")
				.map(({ state, wants }) => `${state}: ${wants}`),
		).toEqual([
			"waiting: act on unsplash.com",
			"answered: act on unsplash.com",
			"waiting: run a script on unsplash.com",
			"answered: run a script on unsplash.com",
		]);
		expect(view.execute).toHaveBeenCalledOnce();
	});
});
