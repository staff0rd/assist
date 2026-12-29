import {
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { checkFeedPage } from "./checkFeedPage";
import { CollectionStopError } from "./CollectionStopError";
import { MAX_PAGES } from "./constants";
import { downloadOriginal } from "./downloadOriginal";
import { imageIndex } from "./imageIndex";
import { loadFeedPage } from "./loadFeedPage";
import { readImages } from "./readImages";
import { redditImagesResume } from "./redditImagesResume";
import { redditImagesRead } from "./redditImagesRead";
import { redditImagesStatus } from "./redditImagesStatus";

vi.mock("./loadFeedPage", () => ({ loadFeedPage: vi.fn() }));
vi.mock("./downloadOriginal", () => ({ downloadOriginal: vi.fn() }));

const url = "https://www.reddit.com/r/whatthefrockk/new/";

function png(width: number, height: number, marker = ""): Buffer {
	const bytes = Buffer.alloc(64);
	bytes.write("\x89PNG\r\n\x1a\n", 0, "latin1");
	bytes.writeUInt32BE(width, 16);
	bytes.writeUInt32BE(height, 20);
	bytes.write(marker, 32);
	return bytes;
}

const pageUrl = (at: number) => (at === 0 ? url : `${url}?after=t3_${at}`);

function pageOf(names: string[], next?: number): string {
	const images = names.map((name) => `<img src="${source(name)}">`).join("");
	const more = next
		? `<faceplate-partial slot="load-after" src="/svc/?after=${btoa(`t3_${next}`)}"></faceplate-partial>`
		: "";
	return `<shreddit-app microapp-pool="logged-out"><a id="login-button"></a><shreddit-post subreddit-name="whatthefrockk" permalink="/r/whatthefrockk/comments/1/a/" post-title="A">${images}</shreddit-post>${more}</shreddit-app>`;
}

function feedOf(...pages: string[][]): void {
	vi.mocked(loadFeedPage).mockImplementation(async (from, minSize) => {
		const at = pages.findIndex((_, page) => pageUrl(page) === from);
		const html = pageOf(pages[at], at + 1 < pages.length ? at + 1 : undefined);
		return checkFeedPage({ url: from, html }, minSize);
	});
}

const loadedPages = () =>
	vi.mocked(loadFeedPage).mock.calls.map(([from]) => from);

const names = (images: { sourceUrl: string }[]) =>
	images.map(({ sourceUrl }) => sourceUrl.slice(18, -4));

const source = (name: string) => `https://i.redd.it/${name}.png`;

function originals(files: Record<string, Buffer> = {}): void {
	vi.mocked(downloadOriginal).mockImplementation(async (from, path) => {
		const name = from.slice("https://i.redd.it/".length, -".png".length);
		writeFileSync(path, files[name] ?? png(1080, 1920, name));
	});
}

function storeUnserved(stored: string[]): void {
	const store = join(dir, "reddit-images");
	mkdirSync(store);
	for (const name of stored) writeFileSync(join(store, `${name}.png`), name);
	imageIndex.save({
		images: stored.map((name) => ({
			file: `${name}.png`,
			sha256: name,
			width: 1080,
			height: 1920,
			sourceUrl: source(name),
			postUrl: "",
			postTitle: "",
		})),
		rejected: {},
		downloads: { day: "", count: 0 },
	});
}

function recordSmall(small: string[], downloadsToday = 0): void {
	const now = new Date();
	const pad = (part: number) => String(part).padStart(2, "0");
	const store = join(dir, "reddit-images");
	mkdirSync(store);
	writeFileSync(
		join(store, "index.json"),
		JSON.stringify({
			images: [],
			rejected: {
				...Object.fromEntries(small.map((name) => [source(name), "small"])),
				[source("copy")]: "duplicate",
				[source("odd")]: "unsupported",
			},
			downloads: {
				day: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
				count: downloadsToday,
			},
		}),
	);
}

let dir: string;

beforeEach(() => {
	vi.clearAllMocks();
	dir = mkdtempSync(join(tmpdir(), "reddit-images-"));
	vi.stubEnv("ASSIST_STORE_DIR", dir);
	originals();
});

afterEach(() => {
	vi.unstubAllEnvs();
	vi.useRealTimers();
	rmSync(dir, { recursive: true, force: true });
});

describe("readImages", () => {
	it("collects only the shortfall and stores the bytes unchanged", async () => {
		feedOf(["a", "b", "c"]);
		const { images, shortfall } = await readImages(2);
		expect(shortfall).toBeUndefined();
		expect(downloadOriginal).toHaveBeenCalledTimes(2);
		expect(images[0]).toEqual({
			path: expect.stringContaining(join(dir, "reddit-images")),
			width: 1080,
			height: 1920,
			sourceUrl: source("a"),
			postUrl: "https://www.reddit.com/r/whatthefrockk/comments/1/a/",
			postTitle: "A",
		});
		expect(readFileSync(images[0].path)).toEqual(png(1080, 1920, "a"));

		expect(names((await readImages(1)).images)).toEqual(["c"]);
		expect(downloadOriginal).toHaveBeenCalledTimes(3);
	});

	it("makes no request when enough unserved images are stored", async () => {
		storeUnserved(["a", "b", "c"]);
		const { images, shortfall } = await readImages(2);
		expect(names(images)).toEqual(["a", "b"]);
		expect(shortfall).toBeUndefined();
		expect(loadFeedPage).not.toHaveBeenCalled();
		expect(downloadOriginal).not.toHaveBeenCalled();
	});

	it("collects only what the unserved images leave missing", async () => {
		storeUnserved(["a", "b"]);
		feedOf(["a", "b", "c", "d"]);
		const { images, shortfall } = await readImages(3);
		expect(names(images)).toEqual(["a", "b", "c"]);
		expect(shortfall).toBeUndefined();
		expect(downloadOriginal).toHaveBeenCalledTimes(1);
	});

	it("follows the feed past collected posts, only as far as needed", async () => {
		feedOf(["a", "b"], ["c"], ["d", "e"], ["f"]);
		await readImages(2);
		expect(loadedPages()).toEqual([pageUrl(0)]);

		vi.mocked(loadFeedPage).mockClear();
		expect(names((await readImages(2)).images)).toEqual(["c", "d"]);
		expect(loadedPages()).toEqual([pageUrl(0), pageUrl(1), pageUrl(2)]);
	});

	it("loads a fixed number of pages at most", async () => {
		feedOf(...Array.from({ length: MAX_PAGES + 5 }, (_, at) => [`p${at}`]));
		const { images, shortfall } = await readImages(MAX_PAGES + 1);
		expect(images).toHaveLength(MAX_PAGES);
		expect(loadFeedPage).toHaveBeenCalledTimes(MAX_PAGES);
		expect(shortfall).toMatchObject({
			missing: 1,
			reason: expect.stringContaining(`first ${MAX_PAGES} feed pages`),
		});
	});

	it("loads no further page once the daily cap is reached", async () => {
		feedOf(
			Array.from({ length: 50 }, (_, at) => `first${at}`),
			["second"],
		);
		const { shortfall } = await readImages(51);
		expect(loadedPages()).toEqual([pageUrl(0)]);
		expect(shortfall?.reason).toContain("limit of 50");
	});

	it("repeats the images served longest ago when there are too few new ones", async () => {
		vi.useFakeTimers({ toFake: ["Date"] });
		feedOf(["a", "b", "c"]);
		for (const name of ["a", "b", "c"]) {
			expect(names((await readImages(1)).images)).toEqual([name]);
			vi.advanceTimersByTime(1000);
		}
		feedOf(["d", "a", "b", "c"]);
		const { images, shortfall } = await readImages(3);
		expect(names(images)).toEqual(["d", "a", "b"]);
		expect(shortfall).toEqual({
			repeated: 2,
			missing: 0,
			reason: "the r/whatthefrockk feed has no more new images",
		});
		vi.advanceTimersByTime(1000);
		expect(names((await readImages(1)).images)).toEqual(["c"]);
	});

	it("rejects duplicate and unreadable images, and does not download them again", async () => {
		feedOf(["a", "copy", "odd"]);
		originals({
			a: png(1080, 1080),
			copy: png(1080, 1080),
			odd: Buffer.alloc(64),
		});
		const first = await readImages(3);
		expect(first.images.map(({ sourceUrl }) => sourceUrl)).toEqual([
			source("a"),
		]);
		expect(first.shortfall).toEqual({
			repeated: 0,
			missing: 2,
			reason: "the r/whatthefrockk feed has no more new images",
		});
		expect(imageIndex.load().rejected).toEqual({
			[source("copy")]: "duplicate",
			[source("odd")]: "unsupported",
		});
		expect(imageIndex.load().downloads.count).toBe(3);
		await readImages(3);
		expect(downloadOriginal).toHaveBeenCalledTimes(3);
	});

	it("stores an image too small for the read, and returns it to a lower minimum without a download", async () => {
		feedOf(["small", "a"]);
		originals({ small: png(4000, 700), a: png(1080, 1080) });
		const first = await readImages(1);
		expect(names(first.images)).toEqual(["a"]);
		expect(first.shortfall).toBeUndefined();
		expect(downloadOriginal).toHaveBeenCalledTimes(2);
		expect(imageIndex.load()).toMatchObject({
			rejected: {},
			downloads: { count: 2 },
		});

		vi.clearAllMocks();
		const second = await readImages(1, 700);
		expect(second.images).toMatchObject([
			{ sourceUrl: source("small"), width: 4000, height: 700 },
		]);
		expect(second.shortfall).toBeUndefined();
		expect(loadFeedPage).not.toHaveBeenCalled();
		expect(downloadOriginal).not.toHaveBeenCalled();
	});

	it("leaves out images under the minimum, new or repeated", async () => {
		feedOf(["small", "a"]);
		originals({ small: png(799, 799), a: png(800, 800) });
		await readImages(2, 799);

		const byDefault = await readImages(2);
		expect(names(byDefault.images)).toEqual(["a"]);
		expect(byDefault.shortfall).toMatchObject({ repeated: 1, missing: 1 });
		expect(names((await readImages(2, 800)).images)).toEqual(["a"]);
		expect(names((await readImages(2, 799)).images).sort()).toEqual([
			"a",
			"small",
		]);
		expect((await readImages(1, 801)).images).toEqual([]);
		expect(downloadOriginal).toHaveBeenCalledTimes(2);
	});

	it("does not download an image the page shows is too small until a lower minimum allows it", async () => {
		const preview = `<img width="799" height="1200" src="https://preview.redd.it/x-v0-small.png?width=640">`;
		vi.mocked(loadFeedPage).mockImplementation(async (_, minSize) =>
			checkFeedPage(
				{
					url,
					html: pageOf(["small"]).replace("<img", `${preview}<img`),
				},
				minSize,
			),
		);
		originals({ small: png(799, 1200) });
		expect((await readImages(1)).images).toEqual([]);
		expect(downloadOriginal).not.toHaveBeenCalled();
		expect(names((await readImages(1, 799)).images)).toEqual(["small"]);
	});

	it("downloads an image recorded as small again only for a minimum below 1080, and only once", async () => {
		recordSmall(["old"], 3);
		feedOf(["copy", "odd", "old"]);
		originals({ old: png(800, 1200) });
		expect((await readImages(1, 1081)).images).toEqual([]);
		expect((await readImages(1, 1080)).images).toEqual([]);
		expect(downloadOriginal).not.toHaveBeenCalled();
		expect(imageIndex.load().rejected[source("old")]).toBe("small");

		expect((await readImages(1, 1079)).images).toEqual([]);
		expect(imageIndex.load()).toMatchObject({
			images: [{ sourceUrl: source("old"), width: 800, height: 1200 }],
			rejected: {
				[source("copy")]: "duplicate",
				[source("odd")]: "unsupported",
			},
			downloads: { count: 4 },
		});
		expect(imageIndex.load().rejected).not.toHaveProperty([source("old")]);

		expect(names((await readImages(2, 800)).images)).toEqual(["old"]);
		expect(downloadOriginal).toHaveBeenCalledTimes(1);
	});

	it("counts images recorded as small towards the daily cap, and keeps the records it did not reach", async () => {
		recordSmall(["old1", "old2"], 49);
		feedOf(["old1", "old2"]);
		originals({ old1: png(800, 1200, "1"), old2: png(800, 1200, "2") });
		const { images, shortfall } = await readImages(2, 800);
		expect(names(images)).toEqual(["old1"]);
		expect(shortfall?.reason).toContain("limit of 50");
		expect(downloadOriginal).toHaveBeenCalledTimes(1);
		expect(imageIndex.load().downloads.count).toBe(50);
		expect(imageIndex.load().rejected).toMatchObject({
			[source("old2")]: "small",
		});
	});

	it("stops at the first block and returns what is stored", async () => {
		feedOf(["a", "b", "c"]);
		vi.mocked(downloadOriginal)
			.mockImplementationOnce(async (_, path) =>
				writeFileSync(path, png(2000, 2000)),
			)
			.mockRejectedValueOnce(
				new CollectionStopError("blocked", "HTTP 429", source("b")),
			);
		const { images, shortfall } = await readImages(3);
		expect(images).toHaveLength(1);
		expect(shortfall).toEqual({
			repeated: 0,
			missing: 2,
			reason: expect.stringMatching(
				/^HTTP 429 .*`assist reddit-images resume`/,
			),
			url: source("b"),
		});
		expect(downloadOriginal).toHaveBeenCalledTimes(2);
		expect(imageIndex.load().downloads.count).toBe(2);
		expect(readdirSync(join(dir, "reddit-images"))).not.toContain(
			"download.part",
		);
	});

	it("returns stored images when collection fails unexpectedly", async () => {
		storeUnserved(["a"]);
		feedOf(["b"]);
		vi.mocked(downloadOriginal).mockRejectedValueOnce(
			Object.assign(new Error("EPERM: rename /home/private"), {
				code: "EPERM",
			}),
		);
		const { images, shortfall } = await readImages(2);
		expect(names(images)).toEqual(["a"]);
		expect(shortfall).toEqual({
			repeated: 0,
			missing: 1,
			reason: "collection failed locally (EPERM)",
		});
		expect(imageIndex.load().block).toBeUndefined();
	});

	it("makes no request after a block until it is cleared", async () => {
		feedOf(["a", "b"]);
		vi.mocked(downloadOriginal).mockRejectedValueOnce(
			new CollectionStopError("blocked", "HTTP 403", source("a")),
		);
		expect((await readImages(1)).images).toHaveLength(0);
		expect(imageIndex.load().block).toEqual({
			code: "blocked",
			reason: "HTTP 403",
			url: source("a"),
			at: expect.any(Number),
		});

		vi.mocked(loadFeedPage).mockClear();
		vi.mocked(downloadOriginal).mockClear();
		expect((await readImages(1)).shortfall).toMatchObject({
			reason: expect.stringContaining("HTTP 403"),
			url: source("a"),
		});
		expect(loadFeedPage).not.toHaveBeenCalled();
		expect(downloadOriginal).not.toHaveBeenCalled();

		vi.spyOn(console, "log").mockImplementation(() => {});
		await redditImagesResume();
		const { images, shortfall } = await readImages(1);
		expect(names(images)).toEqual(["a"]);
		expect(shortfall).toBeUndefined();
	});

	it("does not hold later reads after a stop that is not a block", async () => {
		vi.mocked(loadFeedPage).mockRejectedValueOnce(
			new CollectionStopError("browser-unavailable", "not connected"),
		);
		expect((await readImages(1)).shortfall?.reason).toBe("not connected");
		feedOf(["a"]);
		expect((await readImages(1)).images).toHaveLength(1);
	});

	it("attempts at most 50 downloads a day across reads that run at once", async () => {
		feedOf(Array.from({ length: 60 }, (_, at) => `image${at}`));
		const [first, second] = await Promise.all([readImages(30), readImages(60)]);
		expect(downloadOriginal).toHaveBeenCalledTimes(50);
		expect(first.images.length + second.images.length).toBeGreaterThan(50);
		expect(
			[first, second].map(({ shortfall }) => shortfall?.missing),
		).toContain(10);

		vi.clearAllMocks();
		const capped = await readImages(60);
		expect(capped.shortfall?.reason).toContain("limit of 50");
		expect(loadFeedPage).not.toHaveBeenCalled();
	});

	it("allows downloads again on the next local day", async () => {
		mkdirSync(join(dir, "reddit-images"));
		imageIndex.save({
			images: [],
			rejected: {},
			downloads: { day: "2020-01-01", count: 50 },
		});
		feedOf(["a"]);
		expect((await readImages(1)).images).toHaveLength(1);
	});

	it("fails rather than forget the daily count when the index is unreadable", async () => {
		feedOf(["a"]);
		await readImages(1);
		writeFileSync(join(dir, "reddit-images", "index.json"), "{");
		await expect(readImages(2)).rejects.toThrow("could not read");
	});
});

it("retains only safe challenge evidence after the tab closes and after resume", async () => {
	vi.mocked(loadFeedPage).mockResolvedValueOnce(
		checkFeedPage(
			{
				url: `${url}?js_challenge=1&token=private#private`,
				html: '<title>Reddit security check u/private</title><p>Prove your humanity private@example.com</p><button aria-label="Continue private">Verify</button>',
			},
			800,
		),
	);
	const result = await readImages(1);
	const evidence = imageIndex.load().lastFailure;
	expect(evidence).toMatchObject({
		url,
		challengeMarker: true,
		interaction: "required",
		controls: expect.arrayContaining(["continue", "verify"]),
		wording: expect.arrayContaining(["prove your humanity"]),
		title: expect.arrayContaining(["security check"]),
	});
	expect(evidence?.screenshot).toEqual({ missing: "no page was loaded" });
	const shown = {
		...evidence,
		screenshot: {
			path: null,
			missing: "no page was loaded",
			allowCommand: null,
		},
	};
	expect(result.shortfall?.failure).toEqual(shown);
	expect(
		JSON.stringify(result) +
			readFileSync(join(dir, "reddit-images", "index.json"), "utf8"),
	).not.toMatch(/private|token|<button/);
	expect((await readImages(1)).shortfall?.failure).toEqual(shown);
	const out = vi.spyOn(console, "log").mockImplementation(() => {});
	redditImagesStatus({});
	expect(out.mock.calls.flat().join("\n")).toContain(
		"latest page failure (collection is paused by it)",
	);
	await redditImagesResume();
	expect(imageIndex.load().block).toBeUndefined();
	expect(imageIndex.load().lastFailure).toEqual(evidence);
});

it("records a missing snapshot without retaining raw errors", async () => {
	vi.mocked(loadFeedPage).mockRejectedValueOnce(new Error("token=private"));
	expect(JSON.stringify(await readImages(1))).not.toContain("private");
	expect(imageIndex.load().lastFailure).toMatchObject({
		snapshot: false,
		loginButton: null,
		interaction: "unknown",
		title: [],
	});
});

it("shows a transient failure separately from a pause in stderr and status", async () => {
	storeUnserved(["a"]);
	vi.mocked(loadFeedPage).mockResolvedValueOnce(
		checkFeedPage(
			{
				url: `${url}?js_challenge=1&secret=private`,
				html: "<title>Just a moment u/private</title>Checking your browser",
			},
			800,
		),
	);
	const out = vi.spyOn(console, "log").mockImplementation(() => {});
	const err = vi.spyOn(console, "error").mockImplementation(() => {});
	await redditImagesRead({ json: true, count: 2, minSize: 800 });
	redditImagesStatus({ json: true });
	redditImagesStatus({});
	const read = JSON.parse(out.mock.calls[0][0]);
	const status = JSON.parse(out.mock.calls[1][0]);
	expect(status.lastFailure).toEqual(read.shortfall.failure);
	expect(status.lastFailure.interaction).toBe("automatic");
	expect(out.mock.calls.flat()).toContain("block: none");
	expect(out.mock.calls.flat().join("\n")).toContain(
		"latest page failure (historical, not pausing collection)",
	);
	expect(err.mock.calls.flat().join(" ")).toContain("Retry later.");
	expect(JSON.stringify([out.mock.calls, err.mock.calls])).not.toContain(
		"private",
	);
});

it("keeps why no snapshot was taken", async () => {
	vi.mocked(loadFeedPage).mockRejectedValueOnce(
		new CollectionStopError(
			"site-access-missing",
			"assist is not allowed on reddit.com in the agent browser; to ask the user",
		),
	);
	await readImages(1);
	expect(imageIndex.load().lastFailure?.reason).toBe(
		"assist is not allowed on reddit.com in the agent browser",
	);
});

it("records the page whose next page cannot be told", async () => {
	vi.mocked(loadFeedPage).mockResolvedValueOnce(
		checkFeedPage(
			{
				url,
				html: pageOf(["a"], 1).replace(btoa("t3_1"), "bogus"),
			},
			800,
		),
	);
	expect((await readImages(2)).images).toHaveLength(1);
	expect(imageIndex.load().lastFailure).toMatchObject({
		snapshot: true,
		pool: "logged-out",
		reason: "could not tell which Reddit page comes next",
	});
});

it("reads an index whose saved failure it does not recognise", () => {
	storeUnserved(["a"]);
	const path = join(dir, "reddit-images", "index.json");
	const saved = JSON.parse(readFileSync(path, "utf8"));
	writeFileSync(path, JSON.stringify({ ...saved, lastFailure: { at: "?" } }));
	expect(imageIndex.load()).toMatchObject({ images: [{ file: "a.png" }] });
	expect(imageIndex.load().lastFailure).toBeUndefined();
});
