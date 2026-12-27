import { describe, expect, it } from "vitest";
import { firefoxHost } from "./firefoxHost";

describe("firefoxHost", () => {
	it.each([
		{ platform: "macos", path: "/Applications/firefox", host: "macos" },
		{ platform: "linux", path: "/usr/lib/firefox/firefox", host: "linux" },
		{ platform: "windows", path: String.raw`C:\firefox.exe`, host: "windows" },
		{ platform: "wsl", path: String.raw`C:\firefox.exe`, host: "windows" },
		{ platform: "wsl", path: "/usr/lib/firefox/firefox", host: "linux" },
	])("is $host for $path on $platform", ({ platform, path, host }) => {
		expect(firefoxHost(platform, path)).toBe(host);
	});
});
