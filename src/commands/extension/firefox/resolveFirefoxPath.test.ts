import { homedir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { resolveFirefoxPath } from "./resolveFirefoxPath";

const WINDOWS_DEV = String.raw`C:\Program Files\Firefox Developer Edition\firefox.exe`;

describe("resolveFirefoxPath", () => {
	it.each([
		["wsl", WINDOWS_DEV],
		["windows", WINDOWS_DEV],
		[
			"macos",
			"/Applications/Firefox Developer Edition.app/Contents/MacOS/firefox",
		],
		["linux", "/usr/lib/firefox-devedition/firefox"],
	])("defaults to Developer Edition on %s", (platform, path) => {
		expect(resolveFirefoxPath(platform, undefined, {})).toBe(path);
	});

	it("follows the Program Files folder on Windows", () => {
		expect(
			resolveFirefoxPath("windows", undefined, { ProgramFiles: "D:\\Apps" }),
		).toBe(String.raw`D:\Apps\Firefox Developer Edition\firefox.exe`);
	});

	it("uses the configured path", () => {
		const path = String.raw`D:\Firefox\firefox.exe`;
		expect(resolveFirefoxPath("wsl", path)).toBe(path);
		expect(resolveFirefoxPath("linux", "~/firefox/firefox")).toBe(
			join(homedir(), "firefox", "firefox"),
		);
	});

	it("reads a mounted Windows drive as a Windows path on WSL only", () => {
		const path = "/mnt/d/Firefox/firefox.exe";
		expect(resolveFirefoxPath("wsl", path)).toBe(
			String.raw`D:\Firefox\firefox.exe`,
		);
		expect(resolveFirefoxPath("linux", path)).toBe(path);
	});
});
