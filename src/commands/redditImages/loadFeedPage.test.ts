import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { requestBrowser } from "../browser/requestBrowser";
import type { BrowserRequest } from "../extension/browserLink/types";
import { FEED_URL } from "./constants";
import { CollectionStopError } from "./CollectionStopError";
import { loadFeedPage } from "./loadFeedPage";

vi.mock("../browser/requestBrowser", () => ({ requestBrowser: vi.fn() }));

const feed = readFileSync(join(__dirname, "fixtures", "feed.html.txt"), "utf8");
const check = "<title>Prove your humanity</title>";
const png = Buffer.alloc(64);
png.write("\x89PNG\r\n\x1a\n", 0, "latin1");
png.writeUInt32BE(1280, 16);
png.writeUInt32BE(720, 20);

const sent: string[] = [];

function browser(
	answers: {
		siteAccess?: string;
		snapshot?: object;
		html?: string;
		allSites?: boolean;
		screenshotsFollowSite?: boolean;
		screenshot?: object;
		urls?: string[];
	} = {},
): void {
	const urls = [...(answers.urls ?? [])];
	vi.mocked(requestBrowser).mockImplementation((async (
		_target: unknown,
		request: BrowserRequest,
	) => {
		const name = request.op === "tabs" ? request.action : request.op;
		sent.push(name);
		const tab = { id: 7, active: true, url: FEED_URL };
		if (name === "list") tab.url = urls.shift() ?? FEED_URL;
		const ok = (result: object) => ({ ok: true, result });
		if (name === "status")
			return ok({
				siteAccess: answers.siteAccess ?? "granted",
				allSites: answers.allSites ?? true,
				screenshotsFollowSite: answers.screenshotsFollowSite ?? true,
			});
		if (name === "screenshot")
			return (
				answers.screenshot ??
				ok({ tabUrl: FEED_URL, png: png.toString("base64") })
			);
		if (name === "snapshot")
			return (
				answers.snapshot ?? ok({ tabUrl: FEED_URL, html: answers.html ?? feed })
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
		browser();
		const page = await loadFeedPage(FEED_URL, 800);
		expect(page.images).toHaveLength(3);
		expect(page.stop).toBeUndefined();
		expect(sent).toEqual(["open", "list", "status", "snapshot", "close"]);
		expect(requestBrowser).toHaveBeenLastCalledWith(
			expect.anything(),
			expect.objectContaining({ action: "close", tabId: 7 }),
		);
	});

	it("does not raise a permission prompt when reddit.com is not allowed", async () => {
		browser({ siteAccess: "not granted" });
		await expect(loadFeedPage(FEED_URL, 800)).rejects.toMatchObject({
			code: "site-access-missing",
			reason: expect.stringContaining("`assist browser read --url reddit.com"),
		});
		expect(sent).not.toContain("snapshot");
		expect(sent.at(-1)).toBe("close");
	});

	it("closes the tab when the snapshot fails", async () => {
		browser({ snapshot: { ok: false, error: "the tab crashed" } });
		await expect(loadFeedPage(FEED_URL, 800)).rejects.toThrow(
			"the tab crashed",
		);
		expect(sent.at(-1)).toBe("close");
	});

	it("reports a browser that is not connected", async () => {
		vi.mocked(requestBrowser).mockRejectedValue(
			new Error("the agent profile is not connected (http://private:1)"),
		);
		await expect(loadFeedPage(FEED_URL, 800)).rejects.toMatchObject({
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
	await expect(loadFeedPage(FEED_URL, 800)).rejects.toMatchObject({
		reason: "agent browser request failed",
		url: "https://www.reddit.com/login/",
	});
});

describe("the screenshot of a failed page", () => {
	const captureOf = async () => {
		const { stop } = await loadFeedPage(FEED_URL, 800);
		expect(stop).toBeInstanceOf(CollectionStopError);
		expect(stop).toMatchObject({ code: "interactive-check" });
		return (stop as CollectionStopError).capture;
	};

	it("is taken before the tab closes", async () => {
		browser({ html: check });
		expect(await captureOf()).toEqual({ png });
		expect(sent.slice(-2)).toEqual(["screenshot", "close"]);
	});

	it.each([
		[
			"Firefox access is missing",
			{ allSites: false },
			expect.stringContaining("access all websites"),
		],
		[
			"an older extension could ask for screenshots",
			{ screenshotsFollowSite: false },
			expect.stringContaining("too old"),
		],
	])("is skipped without asking when %s", async (_when, answers, missing) => {
		browser({ html: check, ...answers });
		expect(await captureOf()).toEqual({ missing });
		expect(sent).not.toContain("screenshot");
		expect(sent.at(-1)).toBe("close");
	});

	it.each([
		[
			"the agent browser fails",
			{ screenshot: { ok: false, error: "token=private" } },
			"the agent browser could not capture the page",
		],
		[
			"the image is unusable",
			{ screenshot: { ok: true, result: { tabUrl: FEED_URL, png: "AAAA" } } },
			"the agent browser returned an unusable image",
		],
		[
			"the tab has left the page",
			{ urls: [FEED_URL, "https://www.reddit.com/login/"] },
			"the page changed before it could be captured",
		],
		[
			"another tab was captured",
			{
				screenshot: {
					ok: true,
					result: {
						tabUrl: "https://www.reddit.com/user/private/",
						png: png.toString("base64"),
					},
				},
			},
			"the page changed before it could be captured",
		],
	])("keeps the original stop when %s", async (_when, answers, missing) => {
		browser({ html: check, ...answers });
		expect(await captureOf()).toEqual({ missing });
	});

	it("survives Reddit dropping its challenge parameters", async () => {
		browser({
			html: check,
			urls: [`${FEED_URL}?js_challenge=1&token=private`],
		});
		expect(await captureOf()).toEqual({ png });
	});

	it("is skipped without asking when the site is not allowed", async () => {
		browser({ siteAccess: "not granted" });
		await expect(loadFeedPage(FEED_URL, 800)).rejects.toMatchObject({
			code: "site-access-missing",
			capture: {
				missing:
					"assist was not allowed on the page's site in the agent browser",
			},
		});
		expect(sent).not.toContain("screenshot");
	});

	it("is taken when an allowed page cannot be read", async () => {
		browser({ snapshot: { ok: false, error: "no answer" } });
		await expect(loadFeedPage(FEED_URL, 800)).rejects.toMatchObject({
			code: "browser-unavailable",
			capture: { png },
		});
	});
});
