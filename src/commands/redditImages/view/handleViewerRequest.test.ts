import {
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { createServer, request, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { runHandler } from "../../../shared/runHandler";
import { imageIndex, type StoredImage } from "../imageIndex";
import { handleViewerRequest } from "./handleViewerRequest";

const POST = "https://www.reddit.com/r/whatthefrockk/comments/1/a/";

let dir: string;
let server: Server;

const indexPath = () => join(dir, "reddit-images", "index.json");

function store(...files: string[]): void {
	const images = files.map((file): StoredImage => {
		writeFileSync(join(dir, "reddit-images", file), `bytes of ${file}`);
		return {
			file,
			sha256: file,
			width: 800,
			height: 1200,
			sourceUrl: `https://i.redd.it/${file}`,
			postUrl: POST,
			postTitle: "A <b>title</b>",
			...(file.startsWith("read") && { servedAt: 1 }),
		};
	});
	imageIndex.save({
		images,
		rejected: {},
		downloads: { day: "", count: 0 },
	});
}

/** Sends `path` as written, where fetch would first resolve any `..` in it. */
function get(
	path: string,
): Promise<{ status?: number; type?: string; body: string }> {
	const { port } = server.address() as AddressInfo;
	return new Promise((resolve, reject) => {
		request({ host: "127.0.0.1", port, path }, (res) => {
			let body = "";
			res.on("data", (chunk) => (body += chunk));
			res.on("end", () =>
				resolve({
					status: res.statusCode,
					type: res.headers["content-type"],
					body,
				}),
			);
		})
			.on("error", reject)
			.end();
	});
}

beforeEach(async () => {
	dir = mkdtempSync(join(tmpdir(), "reddit-images-"));
	mkdirSync(join(dir, "reddit-images"));
	vi.stubEnv("ASSIST_STORE_DIR", dir);
	server = createServer((req, res) =>
		runHandler(handleViewerRequest, req, res, 0),
	);
	await new Promise<void>((resolve) => {
		server.listen(0, "127.0.0.1", resolve);
	});
});

afterEach(() => {
	server.close();
	vi.unstubAllEnvs();
	vi.restoreAllMocks();
	rmSync(dir, { recursive: true, force: true });
});

it("serves the page", async () => {
	expect(await get("/")).toMatchObject({ status: 200, type: "text/html" });
});

it("lists what is stored at each request", async () => {
	expect(JSON.parse((await get("/api/images")).body)).toEqual([]);
	store("read.jpg", "new.webp");
	const image = {
		width: 800,
		height: 1200,
		postUrl: POST,
		postTitle: "A <b>title</b>",
	};
	expect(JSON.parse((await get("/api/images")).body)).toEqual([
		{ ...image, file: "read.jpg", unread: false },
		{ ...image, file: "new.webp", unread: true },
	]);
});

it("serves the images in the index with their type", async () => {
	store("a.jpg", "b.webp", "c.png");
	expect(await get("/images/a.jpg")).toEqual({
		status: 200,
		type: "image/jpeg",
		body: "bytes of a.jpg",
	});
	expect((await get("/images/b.webp")).type).toBe("image/webp");
	expect((await get("/images/c.png")).type).toBe("image/png");
});

it("answers 404 to every other path", async () => {
	store("a.jpg", "gone.jpg");
	rmSync(join(dir, "reddit-images", "gone.jpg"));
	writeFileSync(join(dir, "reddit-images", "unlisted.jpg"), "x");
	writeFileSync(join(dir, "outside.jpg"), "x");
	for (const path of [
		"/images/gone.jpg",
		"/images/unlisted.jpg",
		"/images/index.json",
		"/images/../index.json",
		"/images/..%2Foutside.jpg",
		"/images/",
		"/index.json",
		"/a.jpg",
		"/api/other",
	])
		expect({ path, status: (await get(path)).status }).toEqual({
			path,
			status: 404,
		});
});

it("leaves the index unchanged", async () => {
	store("a.jpg");
	const before = readFileSync(indexPath(), "utf8");
	await get("/");
	await get("/api/images");
	await get("/images/a.jpg");
	expect(readFileSync(indexPath(), "utf8")).toBe(before);
});

it("says why the list cannot be loaded", async () => {
	vi.spyOn(console, "error").mockImplementation(() => {});
	writeFileSync(indexPath(), "{");
	const { status, body } = await get("/api/images");
	expect(status).toBe(500);
	expect(JSON.parse(body).error).toContain(`could not read ${indexPath()}`);
});
