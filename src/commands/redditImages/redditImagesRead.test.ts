import {
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { checkFeedPage } from "./checkFeedPage";
import { CollectionStopError } from "./CollectionStopError";
import { DAILY_CAP, FEED_URL } from "./constants";
import { downloadOriginal } from "./downloadOriginal";
import { imageIndex } from "./imageIndex";
import { loadFeedPage } from "./loadFeedPage";
import { redditImagesRead } from "./redditImagesRead";
import { redditImagesResume } from "./redditImagesResume";
import type { ReadResult } from "./types";

vi.mock("./loadFeedPage", () => ({ loadFeedPage: vi.fn() }));
vi.mock("./downloadOriginal", () => ({ downloadOriginal: vi.fn() }));

const feed = readFileSync(join(__dirname, "fixtures", "feed.html.txt"), "utf8")
	// why: the fixture links to a next page, and these tests need the feed's last one
	.replace(/<faceplate-partial/g, "<other-partial");
const ambiguous = {
	url: `${FEED_URL}?js_challenge=1&token=private`,
	html: "<title>Reddit u/private</title><p>private@example.com</p>",
};
const interactive = {
	url: FEED_URL,
	html: "<title>Reddit</title><button>Verify you are human</button>",
};
const signedIn = {
	url: FEED_URL,
	html: feed.replace('"logged-out"', '"logged-in"'),
};

let dir: string;
let previousExitCode: typeof process.exitCode;

function store(count: number, servedAt?: number, downloadsToday = 0): void {
	const files = Array.from({ length: count }, (_, at) => `${at}.png`);
	for (const file of files) writeFileSync(join(dir, "reddit-images", file), "");
	const now = new Date();
	const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
		.map((part) => String(part).padStart(2, "0"))
		.join("-");
	imageIndex.save({
		images: files.map((file) => ({
			file,
			sha256: file,
			width: 1080,
			height: 1920,
			sourceUrl: `https://i.redd.it/${file}`,
			postUrl: "",
			postTitle: "",
			servedAt,
		})),
		// why: the feed's own images are already known, so checking it finds nothing new
		rejected: Object.fromEntries(
			[...feed.matchAll(/https:\/\/i\.redd\.it\/[\w-]+\.\w+/g)].map(([url]) => [
				url,
				"duplicate" as const,
			]),
		),
		downloads: { day, count: downloadsToday },
	});
}

const reachFeed = () =>
	vi
		.mocked(loadFeedPage)
		.mockResolvedValue(checkFeedPage({ url: FEED_URL, html: feed }, 800));

async function read(count: number) {
	const out = vi.spyOn(console, "log").mockImplementation(() => {});
	const err = vi.spyOn(console, "error").mockImplementation(() => {});
	out.mockClear();
	err.mockClear();
	process.exitCode = 0;
	await redditImagesRead({ count, minSize: 800, json: true });
	const stdout = out.mock.calls.flat().join("\n");
	const stderr = err.mock.calls.flat().join("\n");
	const result: ReadResult = JSON.parse(stdout);
	return { ...result, exitCode: process.exitCode, stdout, stderr };
}

beforeEach(() => {
	vi.clearAllMocks();
	previousExitCode = process.exitCode;
	dir = mkdtempSync(join(tmpdir(), "reddit-images-read-"));
	vi.stubEnv("ASSIST_STORE_DIR", dir);
	mkdirSync(join(dir, "reddit-images"));
});

afterEach(() => {
	process.exitCode = previousExitCode;
	vi.unstubAllEnvs();
	vi.restoreAllMocks();
	rmSync(dir, { recursive: true, force: true });
});

describe("100 repeated images", () => {
	it("fails when the page is ambiguous, then retries and succeeds with the same counts", async () => {
		store(100, 1);
		vi.mocked(loadFeedPage).mockResolvedValueOnce(
			checkFeedPage(ambiguous, 800),
		);
		const failed = await read(100);
		expect(failed).toMatchObject({
			exitCode: 1,
			collection: {
				outcome: "failed",
				reasonCode: "unconfirmed-feed",
				interventionRequired: false,
				nextAction: "Inspect Reddit in the agent browser before retrying.",
			},
			shortfall: {
				repeated: 100,
				missing: 0,
				failure: { interaction: "unknown", challengeMarker: true },
			},
		});
		expect(failed.images).toHaveLength(100);
		expect(failed.stdout + failed.stderr).not.toMatch(/private|token/);
		expect(failed.stderr).toContain("collection failed: 0 of 100");

		reachFeed();
		const exhausted = await read(100);
		expect(exhausted).toMatchObject({
			exitCode: 0,
			collection: {
				outcome: "completed",
				reasonCode: "feed-end",
				interventionRequired: false,
				nextAction: null,
			},
			shortfall: { repeated: 100, missing: 0 },
		});
		expect(exhausted.images).toHaveLength(100);
		expect(exhausted.shortfall).not.toHaveProperty("failure");
		expect(exhausted.stderr).toContain("feed check succeeded: 0 of 100");
	});

	it.each([
		["interactive-check", interactive, "Inspect Reddit"],
		["signed-in", signedIn, "Sign out of Reddit"],
	])(
		"pauses on %s without using the browser until resume",
		async (reasonCode, page, action) => {
			store(100, 1);
			vi.mocked(loadFeedPage).mockResolvedValueOnce(checkFeedPage(page, 800));
			const first = await read(100);
			const stop = {
				reasonCode,
				interventionRequired: true,
				nextAction: expect.stringMatching(
					new RegExp(`^${action}.*reddit-images resume`),
				),
			};
			expect(first).toMatchObject({
				exitCode: 1,
				collection: { outcome: "failed", ...stop },
			});

			reachFeed();
			vi.mocked(loadFeedPage).mockClear();
			for (let run = 0; run < 2; run += 1) {
				const paused = await read(100);
				expect(paused).toMatchObject({
					exitCode: 1,
					collection: { outcome: "paused", ...stop },
				});
				expect(paused.images).toHaveLength(100);
				expect(paused.shortfall).toEqual(first.shortfall);
			}
			expect(loadFeedPage).not.toHaveBeenCalled();

			await redditImagesResume();
			expect(await read(100)).toMatchObject({
				exitCode: 0,
				collection: { outcome: "completed", reasonCode: "feed-end" },
			});
		},
	);
});

it("exits by the outcome when there are no images at all", async () => {
	store(0);
	reachFeed();
	expect(await read(2)).toMatchObject({
		exitCode: 0,
		images: [],
		collection: { outcome: "completed" },
		shortfall: { repeated: 0, missing: 2 },
	});
	vi.mocked(loadFeedPage).mockResolvedValue(checkFeedPage(ambiguous, 800));
	expect(await read(2)).toMatchObject({
		exitCode: 1,
		images: [],
		collection: { outcome: "failed" },
		shortfall: { repeated: 0, missing: 2 },
	});
});

it("fails a partial read that new stored images only half fill", async () => {
	store(1);
	vi.mocked(loadFeedPage).mockRejectedValue(
		new CollectionStopError(
			"browser-unavailable",
			"the agent browser is not connected",
		),
	);
	const partial = await read(2);
	expect(partial.images).toHaveLength(1);
	expect(partial).toMatchObject({
		exitCode: 1,
		collection: {
			outcome: "failed",
			reasonCode: "browser-unavailable",
			interventionRequired: false,
		},
		shortfall: { repeated: 0, missing: 1 },
	});
});

it("pauses with the image host's own reason when it refuses a download", async () => {
	store(0);
	const index = imageIndex.load();
	imageIndex.save({ ...index, rejected: {} });
	reachFeed();
	vi.mocked(downloadOriginal).mockRejectedValueOnce(
		new CollectionStopError("http-error", "i.redd.it answered with HTTP 429"),
	);
	await read(1);
	expect(await read(1)).toMatchObject({
		exitCode: 1,
		collection: {
			outcome: "paused",
			reasonCode: "http-error",
			interventionRequired: true,
			nextAction: expect.stringContaining("i.redd.it"),
		},
		shortfall: { reason: expect.stringContaining("HTTP 429") },
	});
});

it("retries after the image host is unavailable", async () => {
	store(0);
	imageIndex.save({ ...imageIndex.load(), rejected: {} });
	reachFeed();
	vi.mocked(downloadOriginal).mockRejectedValueOnce(
		new CollectionStopError(
			"http-unavailable",
			"i.redd.it answered with HTTP 503",
		),
	);
	expect(await read(1)).toMatchObject({
		exitCode: 1,
		collection: {
			outcome: "failed",
			reasonCode: "http-unavailable",
			interventionRequired: false,
			nextAction: "Retry later.",
		},
	});
	vi.mocked(loadFeedPage).mockClear();
	await read(1);
	expect(loadFeedPage).toHaveBeenCalled();
});

it("tells a cache-only read and a daily limit from a feed check", async () => {
	store(2, undefined, DAILY_CAP);
	const cached = await read(2);
	expect(cached).toMatchObject({
		exitCode: 0,
		collection: { outcome: "cached", reasonCode: "enough-stored" },
	});
	expect(cached).not.toHaveProperty("shortfall");
	expect(await read(2)).toMatchObject({
		exitCode: 0,
		collection: {
			outcome: "limited",
			reasonCode: "daily-limit",
			interventionRequired: false,
		},
		shortfall: { repeated: 2, missing: 0 },
	});
	expect(loadFeedPage).not.toHaveBeenCalled();
});

it("prints a parseable failure when the store cannot be read", async () => {
	writeFileSync(join(dir, "reddit-images", "index.json"), "{");
	expect(await read(3)).toMatchObject({
		exitCode: 1,
		images: [],
		collection: { outcome: "failed", reasonCode: "local-error" },
		shortfall: { repeated: 0, missing: 3 },
	});
});
