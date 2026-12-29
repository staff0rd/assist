import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	rmSync,
	statSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { checkFeedPage } from "./checkFeedPage";
import type { CollectionStopError } from "./CollectionStopError";
import { FEED_URL } from "./constants";
import type { PageCapture } from "./failureScreenshot";
import { failureScreenshots } from "./failureScreenshots";
import { type ImageIndex, imageIndex } from "./imageIndex";
import { loadFeedPage } from "./loadFeedPage";
import { redditImagesRead } from "./redditImagesRead";
import { redditImagesResume } from "./redditImagesResume";
import { redditImagesStatus } from "./redditImagesStatus";

vi.mock("./loadFeedPage", () => ({ loadFeedPage: vi.fn() }));

const interactive = "<title>Prove your humanity</title>";
const automatic = "<title>Checking your browser</title>";
const denied = "screenshots were not allowed in the agent browser";

let dir: string;
let previousExitCode: typeof process.exitCode;

function failOn(html: string, capture: PageCapture): void {
	vi.mocked(loadFeedPage).mockImplementationOnce(async () => {
		const page = checkFeedPage({ url: FEED_URL, html }, 800);
		(page.stop as CollectionStopError).capture = capture;
		return page;
	});
}

async function printedBy(run: () => unknown): Promise<string> {
	const out = vi.spyOn(console, "log").mockImplementation(() => {});
	const err = vi.spyOn(console, "error").mockImplementation(() => {});
	out.mockClear();
	err.mockClear();
	await run();
	return [...out.mock.calls, ...err.mock.calls].flat().join("\n");
}

const read = (json = false) =>
	printedBy(() => redditImagesRead({ count: 1, minSize: 800, json }));
const status = () => printedBy(() => redditImagesStatus({}));
const statusJson = async () =>
	JSON.parse(await printedBy(() => redditImagesStatus({ json: true })));

const files = () =>
	readdirSync(dir)
		.filter((name) => name.startsWith("failure-"))
		.map((name) => readFileSync(join(dir, name), "utf8"));

beforeEach(() => {
	previousExitCode = process.exitCode;
	const store = mkdtempSync(join(tmpdir(), "reddit-images-failure-"));
	vi.stubEnv("ASSIST_STORE_DIR", store);
	dir = join(store, "reddit-images");
	mkdirSync(dir);
	vi.useFakeTimers({ now: 1_000, toFake: ["Date"] });
});

afterEach(() => {
	process.exitCode = previousExitCode;
	vi.useRealTimers();
	vi.unstubAllEnvs();
	vi.restoreAllMocks();
	rmSync(join(dir, ".."), { recursive: true, force: true });
});

it("shows the path of an owner-only file, never its bytes", async () => {
	failOn(automatic, { png: Buffer.from("PIXELS") });
	const path = join(dir, "failure-1000.png");
	const printed = [await read(), await status()];
	for (const text of printed) expect(text).toContain(`screenshot: ${path}`);
	const json = await statusJson();
	expect(json.lastFailure.screenshot).toEqual({
		path,
		missing: null,
		allowCommand: null,
	});
	expect([...printed, JSON.stringify(json)].join("")).not.toMatch(
		/PIXELS|UElYRUxT/,
	);
	expect(readFileSync(path, "utf8")).toBe("PIXELS");
	if (process.platform !== "win32")
		expect(statSync(path).mode & 0o777).toBe(0o600);
});

it("replaces the last failure's image with the next one's", async () => {
	failOn(automatic, { png: Buffer.from("first") });
	await read();
	expect(files()).toEqual(["first"]);
	vi.setSystemTime(2_000);
	failOn(automatic, { png: Buffer.from("second") });
	await read();
	expect(files()).toEqual(["second"]);
	vi.setSystemTime(3_000);
	failOn(automatic, { missing: denied });
	await read();
	expect(files()).toEqual([]);
});

it("keeps a pause's image through paused reads and resume, until the next failure", async () => {
	failOn(interactive, { png: Buffer.from("pause") });
	await read();
	const path = join(dir, "failure-1000.png");
	vi.setSystemTime(2_000);
	const paused = JSON.parse(
		(await read(true)).replace(/\ncollection is paused[\s\S]*/, ""),
	);
	expect(paused.shortfall.failure.screenshot.path).toBe(path);
	const { block, lastFailure } = await statusJson();
	expect(block.screenshot.path).toBe(path);
	expect(block.failure).toEqual(lastFailure);
	expect(await status()).toContain(`pause screenshot: ${path}`);

	await printedBy(redditImagesResume);
	expect(files()).toEqual(["pause"]);
	failOn(interactive, { png: Buffer.from("next") });
	await read();
	expect(files()).toEqual(["next"]);
});

it("keeps both images when a later failure is not the one behind the pause", async () => {
	failOn(interactive, { png: Buffer.from("pause") });
	await read();
	const index = imageIndex.load();
	const later: ImageIndex = {
		...index,
		lastFailure: {
			...(index.lastFailure as NonNullable<ImageIndex["lastFailure"]>),
			at: 2_000,
			screenshot: failureScreenshots.save(2_000, {
				png: Buffer.from("later"),
			}),
		},
	};
	failureScreenshots.save(3_000, { png: Buffer.from("orphan") });
	imageIndex.save(later);
	await read();
	expect(files()).toEqual(["pause", "later"]);
	const text = await status();
	expect(text).toContain("historical, not pausing collection");
	expect(text).toContain("page failure that paused collection");
	await printedBy(redditImagesResume);
	expect(files()).toEqual(["later"]);
});

it("gives the command that asks for screenshots when they were not allowed", async () => {
	failOn(interactive, { missing: denied });
	expect(await read()).toContain("collection failed");
	expect(process.exitCode).toBe(1);
	expect(await status()).toContain("assist browser screenshot --doing");
	const { block } = await statusJson();
	expect(block).toMatchObject({
		code: "interactive-check",
		screenshot: {
			path: null,
			missing: denied,
			allowCommand: expect.stringContaining("assist browser screenshot"),
		},
	});
});

it("keeps the original stop when the image cannot be saved", async () => {
	mkdirSync(join(dir, "failure-1000.png"));
	failOn(interactive, { png: Buffer.from("x") });
	await read();
	expect((await statusJson()).block).toMatchObject({
		code: "interactive-check",
		screenshot: { path: null, missing: "the image could not be saved" },
	});
});

it("says when the image has since been deleted", async () => {
	failOn(automatic, { png: Buffer.from("x") });
	await read();
	rmSync(join(dir, "failure-1000.png"));
	expect(await status()).toContain(
		"screenshot: none, because its file is no longer there",
	);
});

it("reads failures and pauses saved before screenshots were kept", async () => {
	failOn(interactive, { png: Buffer.from("x") });
	await read();
	const path = join(dir, "index.json");
	const saved = JSON.parse(readFileSync(path, "utf8"));
	delete saved.lastFailure.screenshot;
	delete saved.block.failure;
	writeFileSync(path, JSON.stringify(saved));
	const { block, lastFailure } = await statusJson();
	const missing = "the failure was saved before screenshots were kept";
	expect(lastFailure.screenshot.missing).toBe(missing);
	expect(block.screenshot.missing).toBe(missing);
	expect(existsSync(path)).toBe(true);
});
