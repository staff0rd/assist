import { describe, expect, it } from "vitest";
import { firefoxInstallHash } from "./firefoxInstallHash";

describe("firefoxInstallHash", () => {
	it("matches Firefox's install hash for known install directories", () => {
		expect(firefoxInstallHash("/Applications/Firefox.app/Contents/MacOS")).toBe(
			"2656FF1E876E9973",
		);
		expect(
			firefoxInstallHash(String.raw`C:\Program Files\Mozilla Firefox`),
		).toBe("308046B0AF4A39CB");
	});

	it("hashes short install paths", () => {
		expect(firefoxInstallHash(String.raw`C:\ff`)).toMatch(/^[0-9A-F]+$/);
		expect(firefoxInstallHash(String.raw`C:\firefox\x`)).toMatch(/^[0-9A-F]+$/);
	});
});
