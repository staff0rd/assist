import { describe, expect, it } from "vitest";
import { firefoxProfileRefusal } from "./firefoxProfileRefusal";
import { isFirefoxRunning } from "./isFirefoxRunning";

const PROFILES = [
	{ name: "work", path: "Profiles/bbb.work", defaultFor: [] },
	{ name: "home", path: "Profiles/ccc.home", defaultFor: [] },
];

describe("firefoxProfileRefusal", () => {
	it("refuses a profile that doesn't exist, naming the existing ones", () => {
		expect(firefoxProfileRefusal("nope", PROFILES, false)).toBe(
			'no Firefox profile named "nope" — existing profiles: work, home',
		);
	});

	it("refuses when Firefox is running", () => {
		expect(firefoxProfileRefusal("work", PROFILES, true)).toMatch(
			/Firefox is running.*quit/,
		);
	});

	it("allows an existing profile while Firefox is closed", () => {
		expect(firefoxProfileRefusal("work", PROFILES, false)).toBeUndefined();
	});
});

describe("isFirefoxRunning", () => {
	it("checks pgrep on macOS", () => {
		expect(isFirefoxRunning("macos", () => "123\n")).toBe(true);
		expect(isFirefoxRunning("macos", () => undefined)).toBe(false);
	});

	it("checks tasklist on Windows", () => {
		expect(
			isFirefoxRunning("windows", () => "firefox.exe   1234 Console  1  100 K"),
		).toBe(true);
		expect(
			isFirefoxRunning(
				"windows",
				() => "INFO: No tasks are running which match the specified criteria.",
			),
		).toBe(false);
	});
});
