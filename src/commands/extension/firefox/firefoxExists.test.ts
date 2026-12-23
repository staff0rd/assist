import { execFileSync } from "node:child_process";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";
import { firefoxExists } from "./firefoxExists";

vi.mock("node:child_process", () => ({ execFileSync: vi.fn() }));

const file = fileURLToPath(import.meta.url);

describe("firefoxExists", () => {
	afterEach(() => vi.resetAllMocks());

	it("wants a file, not a folder", () => {
		expect(firefoxExists("linux", file)).toBe(true);
		expect(firefoxExists("linux", dirname(file))).toBe(false);
		expect(firefoxExists("linux", `${file}.missing`)).toBe(false);
	});

	it("looks up a Windows path from WSL", () => {
		vi.mocked(execFileSync).mockReturnValue(`${file}\n`);
		expect(firefoxExists("wsl", String.raw`C:\firefox.exe`)).toBe(true);
		expect(vi.mocked(execFileSync).mock.calls[0].slice(0, 2)).toEqual([
			"wslpath",
			["-u", String.raw`C:\firefox.exe`],
		]);
	});
});
