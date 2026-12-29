import { beforeEach, describe, expect, it, vi } from "vitest";
import { requestBrowser } from "../browser/requestBrowser";
import type { BrowserRequest } from "../extension/browserLink/types";
import { FEED_URL } from "./constants";
import { loadFeedPage } from "./loadFeedPage";

vi.mock("../browser/requestBrowser", () => ({ requestBrowser: vi.fn() }));

const sent: string[] = [];

function browser(answers: { siteAccess?: string; snapshot?: object }): void {
	vi.mocked(requestBrowser).mockImplementation((async (
		_target: unknown,
		request: BrowserRequest,
	) => {
		const name = request.op === "tabs" ? request.action : request.op;
		sent.push(name);
		const tab = { id: 7, active: true, url: FEED_URL };
		const ok = (result: object) => ({ ok: true, result });
		if (name === "status")
			return ok({ siteAccess: answers.siteAccess ?? "granted" });
		if (name === "snapshot")
			return (
				answers.snapshot ?? ok({ tabUrl: FEED_URL, html: "<html></html>" })
			);
		return ok({
			tabUrl: "",
			tabs: [{ id: 3, active: false }, tab].slice(name === "open" ? 1 : 0),
		});
	}) as never);
}

beforeEach(() => {
	sent.length = 0;
});

describe("loadFeedPage", () => {
	it("opens, snapshots and closes its own tab", async () => {
		browser({});
		expect(await loadFeedPage(FEED_URL)).toEqual({
			url: FEED_URL,
			html: "<html></html>",
		});
		expect(sent).toEqual(["open", "list", "status", "snapshot", "close"]);
		expect(requestBrowser).toHaveBeenLastCalledWith(
			expect.anything(),
			expect.objectContaining({ action: "close", tabId: 7 }),
		);
	});

	it("does not raise a permission prompt when reddit.com is not allowed", async () => {
		browser({ siteAccess: "not granted" });
		await expect(loadFeedPage(FEED_URL)).rejects.toMatchObject({
			code: "site-access-missing",
			reason: expect.stringContaining("`assist browser read --url reddit.com"),
		});
		expect(sent).toEqual(["open", "list", "status", "close"]);
	});

	it("closes the tab when the snapshot fails", async () => {
		browser({ snapshot: { ok: false, error: "the tab crashed" } });
		await expect(loadFeedPage(FEED_URL)).rejects.toThrow("the tab crashed");
		expect(sent.at(-1)).toBe("close");
	});

	it("reports a browser that is not connected", async () => {
		vi.mocked(requestBrowser).mockRejectedValue(
			new Error("the agent profile is not connected (http://private:1)"),
		);
		await expect(loadFeedPage(FEED_URL)).rejects.toMatchObject({
			code: "browser-unavailable",
			reason: "the agent browser is not connected",
		});
	});
});

it("strips credentials and raw messages from browser failures", async () => {
	browser({
		snapshot: {
			ok: false,
			error: "u/private token=private",
			tabUrl: "https://private@www.reddit.com/login/?secret=private",
		},
	});
	await expect(loadFeedPage(FEED_URL)).rejects.toMatchObject({
		reason: "agent browser request failed",
		url: "https://www.reddit.com/login/",
	});
});
