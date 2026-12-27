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
import { CollectionStopError } from "./CollectionStopError";
import { downloadOriginal } from "./downloadOriginal";
import { imageIndex } from "./imageIndex";
import { loadFeedPage } from "./loadFeedPage";
import { readImages } from "./readImages";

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

function feedOf(names: string[]): void {
	const images = names.map((name) => `<img src="${source(name)}">`).join("");
	vi.mocked(loadFeedPage).mockResolvedValue({
		url,
		html: `<shreddit-app microapp-pool="logged-out"><a id="login-button"></a><shreddit-post subreddit-name="whatthefrockk" permalink="/r/whatthefrockk/comments/1/a/" post-title="A">${images}</shreddit-post></shreddit-app>`,
	});
}

const source = (name: string) => `https://i.redd.it/${name}.png`;

function originals(files: Record<string, Buffer> = {}): void {
	vi.mocked(downloadOriginal).mockImplementation(async (from, path) => {
		const name = from.slice("https://i.redd.it/".length, -".png".length);
		writeFileSync(path, files[name] ?? png(1080, 1920, name));
	});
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

		await readImages(3);
		expect(downloadOriginal).toHaveBeenCalledTimes(3);
	});

	it("makes no request when enough images are stored", async () => {
		feedOf(["a"]);
		await readImages(1);
		vi.clearAllMocks();
		expect((await readImages(1)).images).toHaveLength(1);
		expect(loadFeedPage).not.toHaveBeenCalled();
		expect(downloadOriginal).not.toHaveBeenCalled();
	});

	it("rejects small, duplicate and unreadable images, and does not download them again", async () => {
		feedOf(["small", "a", "copy", "odd"]);
		originals({
			small: png(1079, 4000),
			a: png(1080, 1080),
			copy: png(1080, 1080),
			odd: Buffer.alloc(64),
		});
		const first = await readImages(4);
		expect(first.images.map(({ sourceUrl }) => sourceUrl)).toEqual([
			source("a"),
		]);
		expect(first.shortfall).toEqual({
			missing: 3,
			reason: "the first feed page has no more new images",
		});
		expect(imageIndex.load().rejected).toEqual({
			[source("small")]: "small",
			[source("copy")]: "duplicate",
			[source("odd")]: "unsupported",
		});
		expect(imageIndex.load().downloads.count).toBe(4);
		await readImages(4);
		expect(downloadOriginal).toHaveBeenCalledTimes(4);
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
			missing: 2,
			reason: "HTTP 429",
			url: source("b"),
		});
		expect(downloadOriginal).toHaveBeenCalledTimes(2);
		expect(imageIndex.load().downloads.count).toBe(2);
		expect(readdirSync(join(dir, "reddit-images"))).not.toContain(
			"download.part",
		);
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
