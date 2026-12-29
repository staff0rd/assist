import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { imageIndex } from "./imageIndex";
import { redditImagesStatus } from "./redditImagesStatus";

let dir: string;
const printed: string[] = [];

function image(name: string, servedAt?: number, width = 800) {
	writeFileSync(join(dir, "reddit-images", name), name);
	return {
		file: name,
		sha256: name,
		width,
		height: 1920,
		sourceUrl: `https://i.redd.it/${name}`,
		postUrl: "",
		postTitle: "",
		servedAt,
	};
}

beforeEach(() => {
	printed.length = 0;
	dir = mkdtempSync(join(tmpdir(), "reddit-images-"));
	vi.stubEnv("ASSIST_STORE_DIR", dir);
	vi.spyOn(console, "log").mockImplementation((line) => {
		printed.push(line);
	});
});

afterEach(() => {
	vi.unstubAllEnvs();
	vi.restoreAllMocks();
	rmSync(dir, { recursive: true, force: true });
});

it("reports an empty store", () => {
	redditImagesStatus({});
	expect(printed).toEqual([
		"stored: 0",
		"not yet returned: 0",
		"stored but under 800 pixels: 0",
		"downloads today: 0 of 50",
		"block: none",
	]);
});

it("reports stored and unserved images, and a block with how to clear it", () => {
	mkdirSync(join(dir, "reddit-images"));
	const url = "https://i.redd.it/c.png";
	const block = {
		code: "http-error" as const,
		reason: "HTTP 429",
		url,
		at: 1_000,
	};
	imageIndex.save({
		images: [image("a.png", 1), image("b.png"), image("d.png", undefined, 799)],
		rejected: {},
		downloads: { day: "2020-01-01", count: 9 },
		block,
	});
	redditImagesStatus({ json: true });
	expect(JSON.parse(printed[0])).toEqual({
		stored: 2,
		unserved: 1,
		smaller: 1,
		downloadsToday: 0,
		dailyCap: 50,
		block: {
			...block,
			screenshot: {
				path: null,
				missing: "an image download caused the pause, not a page",
				allowCommand: null,
			},
		},
	});
	redditImagesStatus({});
	expect(printed).toContain("stored but under 800 pixels: 1");
	expect(printed.at(-1)).toMatch(
		/^block: HTTP 429 at .*`assist reddit-images resume`.*c\.png/,
	);
});

it("redacts legacy block reasons and account URLs on reopening", () => {
	mkdirSync(join(dir, "reddit-images"));
	writeFileSync(
		join(dir, "reddit-images", "index.json"),
		JSON.stringify({
			...imageIndex.load(),
			block: {
				at: 1000,
				reason: "blocked u/private token=private",
				url: "https://private@www.reddit.com/user/private?token=private",
			},
		}),
	);
	redditImagesStatus({});
	redditImagesStatus({ json: true });
	expect(printed.join(" ")).not.toContain("private");
	expect(imageIndex.load().block).toMatchObject({
		code: "blocked",
		url: "https://www.reddit.com/",
	});
});
