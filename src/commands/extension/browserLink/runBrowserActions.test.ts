import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runBrowserRequest } from "./runBrowserRequest";
import type { BrowserRequest } from "./types";

const github = {
	id: 7,
	windowId: 1,
	active: true,
	url: "https://github.com/a/b",
};

function stubTabs(tabs: Record<string, unknown>) {
	vi.stubGlobal("browser", {
		runtime: { getManifest: () => ({ version: "1.0.0" }) },
		tabs: { query: async () => [github], ...tabs },
		windows: { getLastFocused: async () => ({ id: 1 }) },
	});
}

async function run(request: BrowserRequest) {
	const reply = runBrowserRequest(request);
	await vi.runAllTimersAsync();
	return reply;
}

describe("runBrowserRequest actions", () => {
	beforeEach(() => vi.useFakeTimers());
	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it("clicks through the content script and returns the URL once the tab stops loading", async () => {
		const sendMessage = vi
			.fn()
			.mockResolvedValue({ running: true, result: {} });
		const get = vi
			.fn()
			.mockResolvedValueOnce({ status: "loading", url: github.url })
			.mockResolvedValue({
				status: "complete",
				url: "https://github.com/a/b/pulls",
			});
		stubTabs({ sendMessage, get });
		await expect(run({ op: "click", ref: "ref_3" })).resolves.toEqual({
			ok: true,
			result: { tabUrl: "https://github.com/a/b/pulls" },
		});
		expect(sendMessage).toHaveBeenCalledWith(
			7,
			{
				op: "click",
				ref: "ref_3",
				type: "assist-browser-probe",
			},
			{ frameId: 0 },
		);
		expect(get).toHaveBeenCalledTimes(2);
	});

	it("passes a stale-ref error back without waiting on the tab", async () => {
		const get = vi.fn();
		stubTabs({
			sendMessage: vi.fn().mockResolvedValue({
				running: true,
				error:
					"ref_3 is not on the page any more; re-run `assist browser read` for fresh refs",
			}),
			get,
		});
		await expect(
			run({ op: "type", ref: "ref_3", text: "x" }),
		).resolves.toMatchObject({
			ok: false,
			error: expect.stringContaining("re-run"),
		});
		expect(get).not.toHaveBeenCalled();
	});

	it("loads a URL in the target tab", async () => {
		const update = vi.fn().mockResolvedValue({});
		stubTabs({
			update,
			get: async () => ({ status: "complete", url: "https://github.com/" }),
		});
		await expect(
			run({ op: "navigate", to: "https://github.com/" }),
		).resolves.toEqual({ ok: true, result: { tabUrl: "https://github.com/" } });
		expect(update).toHaveBeenCalledWith(7, { url: "https://github.com/" });
	});

	it.each([
		["back", "goBack"],
		["forward", "goForward"],
	])("goes %s in the tab's history", async (to, method) => {
		const step = vi.fn().mockResolvedValue(undefined);
		stubTabs({
			[method]: step,
			get: async () => ({ status: "complete", url: github.url }),
		});
		await expect(run({ op: "navigate", to })).resolves.toMatchObject({
			ok: true,
		});
		expect(step).toHaveBeenCalledWith(7);
	});

	it("reports a failed navigation with the tab URL", async () => {
		stubTabs({ goBack: vi.fn().mockRejectedValue(new Error("no history")) });
		await expect(run({ op: "navigate", to: "back" })).resolves.toEqual({
			ok: false,
			tabUrl: github.url,
			error: "could not navigate to back: no history",
		});
	});
});
