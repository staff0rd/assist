import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { endRunAllowance } from "./endRunAllowance";
import { runBrowserRequest } from "./runBrowserRequest";
import {
	BROWSER_BADGE_TYPE,
	BROWSER_PROBE_TYPE,
	RUN_ALLOWANCE_MS,
	type RunDecision,
} from "./types";

const START = new Date("2026-12-22T03:00:00Z").getTime();

function stubBrowser(execute = vi.fn()) {
	const state = {
		url: "http://uat.example.com/a",
		decision: "allow" as RunDecision,
	};
	const stored: Record<string, unknown> = {};
	const sent: { type: string; doing?: string }[] = [];
	execute.mockResolvedValue([{ result: { value: "1" } }]);
	vi.stubGlobal("browser", {
		runtime: { getManifest: () => ({ version: "1.0.0" }) },
		tabs: {
			query: async () => [{ id: 7, windowId: 1, active: true, url: state.url }],
			sendMessage: async (_tabId: number, message: { type: string }) => {
				sent.push(message);
				return message.type === BROWSER_PROBE_TYPE
					? {
							running: true,
							result: {
								decision: state.decision,
								host: new URL(state.url).host,
							},
						}
					: true;
			},
		},
		windows: { getLastFocused: async () => ({ id: 1 }) },
		permissions: { contains: async () => true },
		storage: {
			local: {
				get: async (key: string) => ({ [key]: stored[key] }),
				set: async (items: object) => void Object.assign(stored, items),
			},
		},
		userScripts: { execute },
	});
	const run = async (url: string, decision: RunDecision = "declined") => {
		state.url = url;
		state.decision = decision;
		sent.length = 0;
		const reply = await runBrowserRequest({
			op: "run",
			code: "return 1",
			doing: "Checking",
		});
		const asked = sent.some(({ type }) => type === BROWSER_PROBE_TYPE);
		return { reply, asked };
	};
	return { run, sent, execute };
}

describe("runBrowserRequest run allowance", () => {
	beforeEach(() => vi.useFakeTimers({ now: START, toFake: ["Date"] }));
	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it("runs the allowed script, then later ones on that host without a panel", async () => {
		const { run, sent } = stubBrowser();
		const first = await run("http://uat.example.com/a", "allow");
		expect(first.asked).toBe(true);
		expect(first.reply).toEqual({
			ok: true,
			result: {
				tabUrl: "http://uat.example.com/a",
				outcome: "ran",
				value: "1",
			},
		});
		const later = await run("http://uat.example.com/b");
		expect(later.asked).toBe(false);
		expect(later.reply).toMatchObject({
			ok: true,
			result: {
				outcome: "ran",
				allowance: {
					host: "uat.example.com",
					endsAt: START + RUN_ALLOWANCE_MS,
				},
			},
		});
		expect(sent.at(-1)).toMatchObject({
			type: BROWSER_BADGE_TYPE,
			doing: "Checking",
		});
	});

	it("ends an hour after the click, however many scripts ran since", async () => {
		const { run } = stubBrowser();
		await run("http://uat.example.com/", "allow");
		vi.setSystemTime(START + RUN_ALLOWANCE_MS - 1);
		expect((await run("http://uat.example.com/")).asked).toBe(false);
		vi.setSystemTime(START + RUN_ALLOWANCE_MS);
		expect((await run("http://uat.example.com/")).asked).toBe(true);
	});

	it.each([
		"http://example.com/",
		"http://a.uat.example.com/",
		"http://prod.example.com/",
		"http://uat.example.com:8080/",
	])("still asks on %s", async (url) => {
		const { run, execute } = stubBrowser();
		await run("http://uat.example.com/", "allow");
		execute.mockClear();
		expect((await run(url)).asked).toBe(true);
		expect(execute).not.toHaveBeenCalled();
	});

	it("keeps each host's own allowance", async () => {
		const { run } = stubBrowser();
		await run("http://uat.example.com/", "allow");
		await run("http://other.example.com/", "allow");
		expect((await run("http://uat.example.com/")).asked).toBe(false);
		expect((await run("http://other.example.com/")).asked).toBe(false);
	});

	it("asks again on a host whose allowance was ended", async () => {
		const { run } = stubBrowser();
		await run("http://uat.example.com/", "allow");
		await run("http://other.example.com/", "allow");
		await endRunAllowance("uat.example.com");
		expect((await run("http://uat.example.com/")).asked).toBe(true);
		expect((await run("http://other.example.com/")).asked).toBe(false);
	});

	it("asks again after a plain Run", async () => {
		const { run } = stubBrowser();
		await run("http://uat.example.com/", "run");
		expect((await run("http://uat.example.com/")).asked).toBe(true);
	});

	it("reports a tab that left the host before the script started", async () => {
		const { run, execute } = stubBrowser();
		await run("http://uat.example.com/", "allow");
		execute.mockResolvedValue([{ result: { moved: true } }]);
		expect((await run("http://uat.example.com/")).reply).toEqual({
			ok: true,
			result: {
				tabUrl: "http://uat.example.com/",
				outcome: "moved",
				host: "uat.example.com",
			},
		});
	});
});
