import { afterEach, describe, expect, it, vi } from "vitest";
import { runBrowserRequest } from "./runBrowserRequest";
import { BROWSER_BADGE_TYPE, type BrowserRequest } from "./types";

const github = {
	id: 7,
	windowId: 1,
	active: true,
	url: "https://github.com/a/b",
};

const doing = "Opening order 1042";

function stub(tabs: Record<string, unknown> = {}) {
	const calls: string[] = [];
	const sendMessage = vi.fn(async (_tabId: number, message: unknown) => {
		const { type, action, doing } = message as Record<string, unknown>;
		calls.push(
			type === BROWSER_BADGE_TYPE
				? ["badge", action, doing].filter(Boolean).join(":")
				: "probe",
		);
		return type === BROWSER_BADGE_TYPE ? true : { running: true };
	});
	vi.stubGlobal("browser", {
		runtime: { getManifest: () => ({ version: "1.0.0" }) },
		tabs: {
			query: async () => [github],
			sendMessage,
			remove: async () => undefined,
			...tabs,
		},
		windows: { getLastFocused: async () => ({ id: 1 }) },
		permissions: {
			contains: async () => true,
			getAll: async () => ({ origins: [] }),
		},
		storage: { local: { get: async () => ({ screenshotsAllowedAt: 1 }) } },
	});
	return calls;
}

async function run(request: BrowserRequest) {
	vi.useFakeTimers();
	const reply = runBrowserRequest(request);
	await vi.runAllTimersAsync();
	vi.useRealTimers();
	return reply;
}

describe("runBrowserRequest scan badge", () => {
	afterEach(() => vi.unstubAllGlobals());

	it.each<BrowserRequest>([
		{ op: "status" },
		{ op: "tabs", action: "list" },
		{ op: "tabs", action: "close", tabId: 7 },
		{ op: "console", all: true },
	])("sends no badge message for $op", async (request) => {
		const calls = stub();
		await run(request);
		expect(calls.filter((call) => call.startsWith("badge"))).toEqual([]);
	});

	it("hides the badge for the capture and restores it after", async () => {
		const calls = stub({
			captureTab: vi.fn(async () => {
				calls.push("capture");
				return "data:image/png;base64,iVBORw0KGgo=";
			}),
		});
		await expect(run({ op: "screenshot" })).resolves.toMatchObject({
			ok: true,
		});
		expect(calls).toEqual([
			"badge:show",
			"badge:show",
			"badge:conceal",
			"capture",
			"badge:reveal",
		]);
	});

	it("restores the badge when the capture fails", async () => {
		const calls = stub({
			captureTab: vi.fn(async () => {
				calls.push("capture");
				throw new Error("tab closed");
			}),
		});
		await expect(run({ op: "screenshot" })).resolves.toMatchObject({
			ok: false,
		});
		expect(calls.slice(-2)).toEqual(["capture", "badge:reveal"]);
	});

	it("shows the badge on the console's tab", async () => {
		const calls = stub();
		await run({ op: "console" });
		expect(calls[0]).toBe("badge:show");
	});

	it("shows the badge before navigating and again on the landed page", async () => {
		const calls = stub({
			update: vi.fn(async () => {
				calls.push("navigate");
			}),
			get: async () => ({ status: "complete", url: "https://github.com/" }),
		});
		await run({ op: "navigate", to: "https://github.com/", doing });
		expect(calls).toEqual([
			`badge:show:${doing}`,
			`badge:show:${doing}`,
			"navigate",
			`badge:show:${doing}`,
		]);
	});

	it.each<BrowserRequest>([{ op: "screenshot" }, { op: "console" }])(
		"sends the description with the badge for $op",
		async (request) => {
			const calls = stub({
				captureTab: async () => "data:image/png;base64,iVBORw0KGgo=",
			});
			await run({ ...request, doing });
			expect(calls[0]).toBe(`badge:show:${doing}`);
		},
	);

	it.each<BrowserRequest>([
		{ op: "click", ref: "ref_1" },
		{ op: "type", ref: "ref_1", text: "x" },
		{ op: "upload", name: "a.txt", mime: "text/plain", base64: "" },
	])("tells the page that $op is an action", async (request) => {
		const calls = stub({
			get: async () => ({ status: "complete", url: github.url }),
		});
		await run({ ...request, doing });
		expect(calls).toEqual([`badge:act:${doing}`, "probe"]);
	});
});
