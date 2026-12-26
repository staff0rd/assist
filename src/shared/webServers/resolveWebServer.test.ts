import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { recordWebServer } from "./recordWebServer";
import { DEFAULT_WEB_SERVER, resolveWebServer } from "./resolveWebServer";

const DEAD_PID = 2 ** 22 + 1;

describe("resolveWebServer", () => {
	let dir: string;

	beforeEach(() => {
		dir = mkdtempSync(join(tmpdir(), "web-servers-"));
	});
	afterEach(() => rmSync(dir, { recursive: true, force: true }));

	function record(port: number, pid: number, startedAt: number): void {
		writeFileSync(
			join(dir, `${port}.json`),
			JSON.stringify({ port, pid, startedAt }),
		);
	}

	it("finds a web server running on a port other than 3100", () => {
		recordWebServer(3200, dir);
		expect(resolveWebServer(undefined, dir)).toBe("http://localhost:3200");
	});

	it("lets an explicit --server override the running web server", () => {
		record(3200, process.pid, 1);
		expect(resolveWebServer("http://other:4000", dir)).toBe(
			"http://other:4000",
		);
	});

	it("prefers the most recently started of several running web servers", () => {
		record(3200, process.pid, 1);
		record(3300, process.pid, 2);
		expect(resolveWebServer(undefined, dir)).toBe("http://localhost:3300");
	});

	it("skips records left by web servers that have exited", () => {
		record(3200, DEAD_PID, 1);
		expect(resolveWebServer(undefined, dir)).toBe(DEFAULT_WEB_SERVER);
	});

	it("falls back to localhost:3100 when nothing is recorded", () => {
		expect(resolveWebServer(undefined, join(dir, "missing"))).toBe(
			"http://localhost:3100",
		);
	});
});
