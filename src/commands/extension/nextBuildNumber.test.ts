import { describe, expect, it } from "vitest";
import { nextBuildNumber } from "./nextBuildNumber";

describe("nextBuildNumber", () => {
	it("starts at 1 with no previous pack", () => {
		expect(nextBuildNumber(undefined, "0.1.0", "a")).toBe(1);
	});

	it("keeps the build number for unchanged content", () => {
		expect(
			nextBuildNumber({ version: "0.1.0", hash: "a", build: 3 }, "0.1.0", "a"),
		).toBe(3);
	});

	it("bumps the build number for changed content", () => {
		expect(
			nextBuildNumber({ version: "0.1.0", hash: "a", build: 3 }, "0.1.0", "b"),
		).toBe(4);
	});

	it("restarts at 1 for a new version", () => {
		expect(
			nextBuildNumber({ version: "0.1.0", hash: "a", build: 3 }, "0.2.0", "a"),
		).toBe(1);
	});
});
