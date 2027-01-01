import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cpuHistoryStore } from "./cpuHistoryStore";

let dir: string;

beforeEach(() => {
	dir = mkdtempSync(join(tmpdir(), "cpu-history-"));
	vi.stubEnv("ASSIST_STORE_DIR", dir);
});

afterEach(() => {
	vi.unstubAllEnvs();
	rmSync(dir, { recursive: true, force: true });
});

describe("cpuHistoryStore", () => {
	it("reads back the samples it saved", () => {
		const samples = [
			{ at: 1, percent: 10 },
			{ at: 2, percent: 20 },
		];
		cpuHistoryStore(3000).save(samples);
		expect(cpuHistoryStore(3000).load()).toEqual(samples);
	});

	it("keeps each web server's history apart", () => {
		cpuHistoryStore(3000).save([{ at: 1, percent: 10 }]);
		cpuHistoryStore(3001).save([{ at: 1, percent: 90 }]);
		expect(cpuHistoryStore(3000).load()).toEqual([{ at: 1, percent: 10 }]);
	});

	it("starts empty when there is no file", () => {
		expect(cpuHistoryStore(3000).load()).toEqual([]);
	});

	it("starts empty when the file is corrupt", () => {
		writeFileSync(join(dir, "cpu-history-3000.json"), "{not json");
		expect(cpuHistoryStore(3000).load()).toEqual([]);
	});

	it("skips entries that are not samples", () => {
		writeFileSync(
			join(dir, "cpu-history-3000.json"),
			JSON.stringify({ samples: [{ at: 1, percent: 5 }, { at: "x" }, null] }),
		);
		expect(cpuHistoryStore(3000).load()).toEqual([{ at: 1, percent: 5 }]);
	});
});
