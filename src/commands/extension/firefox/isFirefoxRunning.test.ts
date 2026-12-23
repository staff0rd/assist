import { describe, expect, it, vi } from "vitest";
import { isFirefoxRunning } from "./isFirefoxRunning";

const DEV = String.raw`C:\Program Files\Firefox Developer Edition\firefox.exe`;
const RELEASE = String.raw`C:\Program Files\Mozilla Firefox\firefox.exe`;
const MAC_DEV =
	"/Applications/Firefox Developer Edition.app/Contents/MacOS/firefox";
const MAC_RELEASE = "/Applications/Firefox.app/Contents/MacOS/firefox";
const LINUX_DEV = "/usr/lib/firefox-devedition/firefox";
const LINUX_RELEASE = "/usr/lib/firefox/firefox";

const failing = (code: unknown) => async () => {
	throw Object.assign(new Error("failed"), { code });
};

const printing = (output: string) => ({
	run: vi.fn(async (_command: string, _args: string[]) => output),
	readExe: vi.fn(async (pid: string) =>
		pid === "1" ? LINUX_DEV : LINUX_RELEASE,
	),
});

describe("isFirefoxRunning", () => {
	it.each([
		{ platform: "windows", path: DEV, same: DEV, other: RELEASE },
		{ platform: "wsl", path: DEV, same: DEV, other: RELEASE },
		{ platform: "macos", path: MAC_DEV, same: MAC_DEV, other: MAC_RELEASE },
		{ platform: "linux", path: LINUX_DEV, same: "1", other: "2" },
		{ platform: "wsl", path: LINUX_DEV, same: "1", other: "2" },
	])(
		"tells $path from another install on $platform",
		async ({ platform, path, same, other }) => {
			const running = (output: string) =>
				isFirefoxRunning(platform, path, printing(output));
			expect(await running(`${other}\n${same}\n`)).toBe(true);
			expect(await running(`${other}\n`)).toBe(false);
			expect(await running("")).toBe(false);
		},
	);

	it("asks Windows for its programs from WSL", async () => {
		const probe = printing(`${DEV}\r\n`);
		expect(await isFirefoxRunning("wsl", DEV, probe)).toBe(true);
		expect(probe.run.mock.calls.map(([command]) => command)).toEqual([
			"powershell.exe",
		]);
	});

	it("ignores case and slash direction in Windows paths", async () => {
		const path = "c:/program files/firefox developer edition/FIREFOX.EXE";
		expect(await isFirefoxRunning("wsl", path, printing(DEV))).toBe(true);
	});

	it("can't tell when a running Firefox hides its path", async () => {
		const running = (output: string) =>
			isFirefoxRunning("windows", DEV, printing(output));
		expect(await running(`${RELEASE}\r\n?\r\n`)).toBeUndefined();
		expect(await running(`?\r\n${DEV}\r\n`)).toBe(true);
	});

	it("reads no pgrep match as closed", async () => {
		const probe = { ...printing(""), run: failing(1) };
		expect(await isFirefoxRunning("linux", LINUX_DEV, probe)).toBe(false);
	});

	it("matches any install when no path is given", async () => {
		expect(
			await isFirefoxRunning("windows", undefined, printing(RELEASE)),
		).toBe(true);
	});

	it.each(["macos", "linux", "windows", "wsl", "unknown"])(
		"is undefined on %s when it can't look",
		async (platform) => {
			const probe = { ...printing(""), run: failing("ENOENT") };
			expect(await isFirefoxRunning(platform, DEV, probe)).toBeUndefined();
		},
	);
});
