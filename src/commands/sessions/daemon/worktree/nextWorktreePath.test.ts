import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { nextWorktreePath } from "./nextWorktreePath";

describe("nextWorktreePath", () => {
	it("picks the first adjacent suffix starting at -2", () => {
		expect(nextWorktreePath("/git/foo", "/git", () => false)).toBe(
			join("/git/foo-2"),
		);
	});

	it("skips taken suffixes and never clobbers an existing path", () => {
		const taken = new Set([join("/git/foo-2"), join("/git/foo-3")]);
		expect(nextWorktreePath("/git/foo", "/git", (p) => taken.has(p))).toBe(
			join("/git/foo-4"),
		);
	});

	it("honours a configured root distinct from the clone's parent", () => {
		expect(nextWorktreePath("/git/foo", "/scratch", () => false)).toBe(
			join("/scratch/foo-2"),
		);
	});
});
