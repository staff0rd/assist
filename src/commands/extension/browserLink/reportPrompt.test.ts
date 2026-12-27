import { afterEach, describe, expect, it, vi } from "vitest";
import { listenForSiteGrants } from "../siteGrant/listenForSiteGrants";
import { runBrowserRequest } from "./runBrowserRequest";
import {
	BROWSER_PROBE_TYPE,
	type GrantProgress,
	RUN_ALLOWANCES_KEY,
	SITE_GRANT_TIMEOUT_MS,
} from "./types";

function stubBrowser({
	url = "https://github.com/a/b",
	stored = {},
	ask = async (): Promise<string> => "run",
}: {
	url?: string;
	stored?: Record<string, unknown>;
	ask?: () => Promise<string>;
} = {}) {
	const events: string[] = [];
	const listeners: ((message: unknown) => unknown)[] = [];
	const closed: ((id: number) => void)[] = [];
	const create = vi.fn().mockResolvedValue({ id: 99 });
	const browser = {
		runtime: {
			getManifest: () => ({ version: "1.0.0" }),
			getURL: (path: string) => `https://extension/${path}`,
			onMessage: {
				addListener: (l: (message: unknown) => unknown) => listeners.push(l),
			},
		},
		tabs: {
			query: async () => [{ id: 7, windowId: 1, active: true, url }],
			sendMessage: async (_tabId: number, message: { type: string }) =>
				message.type === BROWSER_PROBE_TYPE
					? {
							running: true,
							result: { decision: await ask(), host: new URL(url).host },
						}
					: true,
		},
		windows: {
			getLastFocused: async () => ({ id: 1 }),
			create,
			remove: async () => undefined,
			onRemoved: { addListener: (l: (id: number) => void) => closed.push(l) },
		},
		permissions: {
			contains: async () => true,
			getAll: async () => ({ origins: [] }),
		},
		storage: {
			local: {
				get: async (key: string) => ({ [key]: stored[key] }),
				set: async (items: object) => void Object.assign(stored, items),
			},
		},
		scripting: { executeScript: async () => [] },
		userScripts: {
			execute: async () => {
				events.push("script runs");
				return [{ result: { value: "1" } }];
			},
		},
	};
	vi.stubGlobal("browser", browser);
	listenForSiteGrants(browser as never);
	const run = () =>
		runBrowserRequest(
			{ op: "run", code: "return 1" },
			{
				onGrant: ({ state, wants }: GrantProgress) =>
					void (state !== "opened" && events.push(`${state}: ${wants}`)),
			},
		);
	const answerGrant = (allowed: boolean) => {
		const id = new URL(create.mock.calls[0][0].url).searchParams.get("id");
		for (const l of listeners) l({ type: "assist-site-grant", id, allowed });
	};
	const closeGrant = () => {
		for (const l of closed) l(99);
	};
	return { run, events, create, answerGrant, closeGrant };
}

const SCRIPT = "run a script on github.com";
const SITE = "act on amazon.com";
const amazon = "https://amazon.com/";

describe("reportPrompt", () => {
	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it.each(["run", "allow"])(
		"reports a script approval answered with %s before the script runs",
		async (decision) => {
			const { run, events } = stubBrowser({ ask: async () => decision });
			await run();
			expect(events).toEqual([
				`waiting: ${SCRIPT}`,
				`answered: ${SCRIPT}`,
				"script runs",
			]);
		},
	);

	it.each([
		["is declined", async () => "declined"],
		["times out", async () => "timeout"],
		["loses its tab", () => Promise.reject(new Error("tab closed"))],
	])("reports answered when a script approval %s", async (_how, ask) => {
		const { run, events } = stubBrowser({ ask });
		await run();
		expect(events).toEqual([`waiting: ${SCRIPT}`, `answered: ${SCRIPT}`]);
	});

	it("reports nothing for a script a stored allowance covers", async () => {
		const { run, events } = stubBrowser({
			stored: { [RUN_ALLOWANCES_KEY]: { "github.com": Date.now() + 60_000 } },
		});
		await run();
		expect(events).toEqual(["script runs"]);
	});

	it("reports a site grant and then a script approval in one command", async () => {
		const { run, events, create, answerGrant } = stubBrowser({ url: amazon });
		const reply = run();
		await vi.waitFor(() => expect(create).toHaveBeenCalled());
		expect(events).toEqual([`waiting: ${SITE}`]);
		answerGrant(true);
		await reply;
		expect(events).toEqual([
			`waiting: ${SITE}`,
			`answered: ${SITE}`,
			"waiting: run a script on amazon.com",
			"answered: run a script on amazon.com",
			"script runs",
		]);
	});

	it.each(["denied", "closed", "timed out"])(
		"reports a grant window answered when it is %s",
		async (how) => {
			vi.useFakeTimers();
			const { run, events, answerGrant, closeGrant } = stubBrowser({
				url: amazon,
			});
			const replies = [run(), run()];
			await vi.advanceTimersByTimeAsync(0);
			expect(events).toEqual([`waiting: ${SITE}`, `waiting: ${SITE}`]);
			if (how === "denied") answerGrant(false);
			else if (how === "closed") {
				closeGrant();
				await vi.advanceTimersByTimeAsync(500);
			} else await vi.advanceTimersByTimeAsync(SITE_GRANT_TIMEOUT_MS);
			await Promise.all(replies);
			expect(events.slice(2)).toEqual([
				`answered: ${SITE}`,
				`answered: ${SITE}`,
			]);
		},
	);
});
