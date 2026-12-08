import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { flushIfFailed } from "./spawnCommand";
import { MAX_FAILURE_OUTPUT_CHARS } from "./tailOutput";

describe("flushIfFailed", () => {
	let written: string[];

	beforeEach(() => {
		written = [];
		vi.spyOn(process.stdout, "write").mockImplementation((data) => {
			written.push(String(data));
			return true;
		});
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	describe("when the script passed", () => {
		it("writes nothing", () => {
			flushIfFailed(0, [Buffer.from("noise\n")]);
			expect(written).toEqual([]);
		});
	});

	describe("when the script failed", () => {
		it("writes short output in full", () => {
			flushIfFailed(1, [Buffer.from("FAIL "), Buffer.from("x.test.ts\n")]);
			expect(written).toEqual(["FAIL x.test.ts\n"]);
		});

		it("bounds long output to its tail so the summary is shown", () => {
			const noise = "noise line\n".repeat(5000);
			flushIfFailed(1, [Buffer.from(noise), Buffer.from("1 failed\n")]);
			const out = written.join("");
			expect(out.length).toBeLessThan(MAX_FAILURE_OUTPUT_CHARS + 100);
			expect(out).toMatch(/^\[\d+ earlier characters of output omitted\]\n/);
			expect(out.endsWith("1 failed\n")).toBe(true);
		});
	});
});
